/* ============================================================
   منصة الشرق الأوسط التعليمية — الأدوات الإضافية
   الحساب، مقارنة المنح، الرزنامة الأكاديمية والتذكير، خريطة الجامعات،
   مكتبة النماذج، قوائم التحقق داخل صفحات المنح، وأقسام الصفحة الرئيسية.
   كل البيانات تُقرأ من data.js.
   ============================================================ */
(function () {
  "use strict";
  var M = window.MEP, D = M.D, LS = M.LS, esc = M.esc, t = M.t, lang = M.lang;
  function tx(ar, en) { return lang === "ar" ? ar : en; }
  function byId(id) { return D.compare.filter(function (c) { return c.id === id; })[0] || null; }
  function fpById(fid) { return (D.filePrep.scholarships || []).filter(function (s) { return s.id === fid; })[0] || null; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- الحساب: زر الترويسة ---------- */
  function afterMount(prefix) {
    var a = document.getElementById("mepAcct"); if (!a) return;
    var u = M.sessUser();
    var ic = window.MEPICON ? window.MEPICON.svg("user") : "<span>👤</span>";
    a.href = (prefix || "") + "account.html";
    a.innerHTML = u
      ? (u.picture ? '<img src="' + esc(u.picture) + '" alt="" referrerpolicy="no-referrer">' : ic) + "<b>" + esc(firstName(u.name)) + "</b>"
      : ic + "<b>" + esc(tx("تسجيل الدخول", "Sign in")) + "</b>";
    a.setAttribute("aria-label", u ? tx("حسابي", "My account") : tx("تسجيل الدخول", "Sign in"));
  }
  function firstName(n) { return String(n || "").split(" ")[0] || n; }

  /* ---------- التذكير قبل الإغلاق ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function parse(iso) { var p = iso.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function icsEsc(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }
  function siteUrl(path) { return location.origin + location.pathname.replace(/[^\/]*$/, "") + (path || ""); }

  function remindItems() {
    var list = D.compare.filter(function (c) { return c.deadline; }).map(function (c) {
      return { id: c.id, name: t(c.name), deadline: c.deadline, page: c.page };
    });
    return list.sort(function (a, b) { return a.deadline < b.deadline ? -1 : 1; });
  }
  function icsEvent(it) {
    var d = parse(it.deadline), now = new Date();
    var stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + "T" + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + "00Z";
    var title = tx("آخر موعد للتقديم: ", "Application deadline: ") + it.name;
    var desc = tx("تذكير من منصة الشرق الأوسط التعليمية. تحقق من الإعلان الرسمي قبل التقديم.", "Reminder from the Middle East Educational Platform. Verify the official notice before applying.") + "\n" + siteUrl(it.page);
    return [
      "BEGIN:VEVENT",
      "UID:" + it.id + "-" + it.deadline + "@middleeast.stream",
      "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + ymd(d),
      "DTEND;VALUE=DATE:" + ymd(addDays(d, 1)),
      "SUMMARY:" + icsEsc(title),
      "DESCRIPTION:" + icsEsc(desc),
      "URL:" + siteUrl(it.page),
      "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc(tx("يغلق التقديم بعد أسبوع: ", "Applications close in one week: ") + it.name), "END:VALARM",
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc(tx("يغلق التقديم غدًا: ", "Applications close tomorrow: ") + it.name), "END:VALARM",
      "END:VEVENT"
    ].join("\r\n");
  }
  function icsHref(items) {
    var body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//middleeast.stream//deadlines//AR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"]
      .concat(items.map(icsEvent)).concat(["END:VCALENDAR"]).join("\r\n");
    return "data:text/calendar;charset=utf-8," + encodeURIComponent(body);
  }
  function gcalHref(it) {
    var r = addDays(parse(it.deadline), -7);
    var q = "action=TEMPLATE&text=" + encodeURIComponent("⏰ " + tx("يغلق التقديم بعد أسبوع: ", "Closes in one week: ") + it.name) +
      "&dates=" + ymd(r) + "/" + ymd(addDays(r, 1)) +
      "&details=" + encodeURIComponent(tx("آخر موعد: ", "Deadline: ") + M.fmtDate(it.deadline) + "\n" + siteUrl(it.page));
    return "https://calendar.google.com/calendar/render?" + q;
  }
  function waHref(it) {
    var msg = tx("مرحبًا، أرجو تذكيري قبل أسبوع من إغلاق التقديم على: ", "Hello, please remind me one week before applications close for: ") + it.name + " (" + M.fmtDate(it.deadline) + ")";
    return "https://wa.me/" + D.contact.whatsapp + "?text=" + encodeURIComponent(msg);
  }
  function remindButtons(it) {
    return '<div class="mep-remind-btns">' +
      '<a class="mep-btn sm" href="' + icsHref([it]) + '" download="deadline-' + esc(it.id) + '.ics">📅 ' + esc(tx("أضف إلى تقويم الجوال", "Add to phone calendar")) + "</a>" +
      '<a class="mep-btn sm ghost" href="' + esc(gcalHref(it)) + '" target="_blank" rel="noopener">🗓️ Google Calendar</a>' +
      '<a class="mep-btn sm ghost wa" href="' + esc(waHref(it)) + '" target="_blank" rel="noopener">' + (window.MEPICON ? MEPICON.svg("msg") + " " : "") + esc(tx("اطلب تذكيرًا عبر واتساب", "Ask for a WhatsApp reminder")) + "</a>" +
      "</div>";
  }
  function remindBlock(id) {
    var c = byId(id); if (!c || !c.deadline) return "";
    var it = { id: c.id, name: t(c.name), deadline: c.deadline, page: c.page };
    var left = M.daysLeft(c.deadline);
    if (left !== null && left < 0) return "";
    return '<section class="mep-section mep-remind mep-fade"><h3>⏰ ' + esc(tx("ذكّرني قبل إغلاق التقديم", "Remind me before applications close")) + "</h3>" +
      "<p>" + esc(tx("يضيف الموعد إلى تقويم جوالك مع تنبيه قبل الإغلاق بأسبوع وتنبيه آخر قبله بيوم. يعمل مع تقويم آيفون وأندرويد، ومع تقويم Google و Outlook.", "Adds the deadline to your phone calendar with an alert one week before and another one day before. Works with iPhone, Android, Google and Outlook calendars.")) + "</p>" +
      remindButtons(it) + "</section>";
  }

  /* ---------- قائمة التحقق داخل صفحة المنحة ---------- */
  function checklistBlock(id) {
    var c = byId(id); var fp = c && fpById(c.fp); if (!fp) return "";
    var checks = LS.get(M.userKey("mep-checks"), {});
    var done = fp.items.filter(function (i) { return checks[i.id]; }).length;
    return '<section class="mep-section mep-fade mep-cl" data-fp="' + esc(fp.id) + '"><h3>✅ ' + esc(tx("قائمة التحقق من الأوراق", "Document checklist")) + "</h3>" +
      '<p class="mep-src">' + esc(tx("علّم كل وثيقة تجهزها — يُحفظ تقدمك تلقائيًا" + (M.sessUser() ? " على حسابك." : " على هذا الجهاز. سجّل الدخول لحفظه على حسابك."), "Tick each document as you prepare it — progress saves automatically" + (M.sessUser() ? " to your account." : " on this device. Sign in to keep it on your account."))) + "</p>" +
      '<div class="mep-progress"><i style="width:' + Math.round(done / fp.items.length * 100) + '%"></i></div>' +
      '<div class="mep-progress-label">' + esc(t(M.T.progressOf).replace("{d}", done).replace("{t}", fp.items.length)) + "</div>" +
      '<div class="mep-check" style="margin-top:12px">' + fp.items.map(function (i) {
        return '<label class="mep-check-item' + (checks[i.id] ? " done" : "") + '" data-cid="' + esc(i.id) + '"><input type="checkbox"' + (checks[i.id] ? " checked" : "") + '><span class="t">' + esc(t(i.text)) + '</span><span class="mep-req-tag ' + esc(i.req) + '">' + esc(t(M.T.reqTags[i.req])) + "</span></label>";
      }).join("") + "</div>" +
      '<p style="margin:12px 0 0"><a href="../templates/motivation-letter.docx" download>✍️ ' + esc(tx("نموذج خطاب الدافع (Word)", "Motivation letter template (Word)")) + '</a> · <a href="templates.html">' + esc(tx("كل النماذج", "All templates")) + "</a></p></section>";
  }
  function bindDetail() {
    $$(".mep-cl .mep-check-item input").forEach(function (inp) {
      inp.addEventListener("change", function () {
        var el = inp.closest(".mep-check-item"), id = el.getAttribute("data-cid");
        var checks = LS.get(M.userKey("mep-checks"), {});
        if (inp.checked) checks[id] = true; else delete checks[id];
        LS.set(M.userKey("mep-checks"), checks);
        el.classList.toggle("done", inp.checked);
        var sec = el.closest(".mep-cl"), all = $$(".mep-check-item", sec).length, dn = $$(".mep-check-item.done", sec).length;
        $(".mep-progress i", sec).style.width = Math.round(dn / all * 100) + "%";
        $(".mep-progress-label", sec).textContent = t(M.T.progressOf).replace("{d}", dn).replace("{t}", all);
      });
    });
  }

  /* ---------- مقارنة المنح ---------- */
  function renderCompare() {
    var sel = LS.get("mep-cmp", D.compare.slice(0, 3).map(function (c) { return c.id; }));
    var html = M.banner({ ar: "مقارنة المنح", en: "Compare scholarships" }, { ar: "اختر منحتين أو ثلاثًا لتراها جنبًا إلى جنب: الراتب الشهري، السكن، شروط اللغة، وموعد الإغلاق.", en: "Pick two or three to see them side by side: monthly stipend, housing, language requirements and deadline." }) +
      '<div class="mep-wrap" style="margin-top:22px"><div class="mep-cmp-pick">' +
      D.compare.map(function (c) { return '<label class="mep-chip' + (sel.indexOf(c.id) !== -1 ? " on" : "") + '"><input type="checkbox" value="' + esc(c.id) + '"' + (sel.indexOf(c.id) !== -1 ? " checked" : "") + "> " + esc(t(c.name)) + "</label>"; }).join("") +
      '</div><div id="cmpOut"></div><p class="mep-note">' + esc(t(M.T.verifyWarn)) + "</p></div>";
    M.mount("compare", html);
    function draw() {
      var cols = D.compare.filter(function (c) { return sel.indexOf(c.id) !== -1; });
      var out = $("#cmpOut");
      if (cols.length < 2) { out.innerHTML = '<div class="mep-empty">' + esc(tx("اختر منحتين على الأقل للمقارنة (حتى 3).", "Pick at least two to compare (up to 3).")) + "</div>"; return; }
      var checks = LS.get(M.userKey("mep-checks"), {});
      var rows = [
        ["🌍", tx("الدولة", "Country"), function (c) { return esc(t(c.country)); }],
        ["🏷️", tx("النوع", "Type"), function (c) { return esc(t(c.type)); }],
        ["🎓", tx("الرسوم الدراسية", "Tuition"), function (c) { return esc(t(c.tuition)); }],
        ["💵", tx("الراتب الشهري", "Monthly stipend"), function (c) { return esc(t(c.stipend)); }],
        ["🏠", tx("السكن", "Housing"), function (c) { return esc(t(c.housing)); }],
        ["🗣️", tx("شروط اللغة / القبول", "Language / admission"), function (c) { return esc(t(c.language)); }],
        ["📅", tx("موعد الإغلاق", "Deadline"), function (c) { return c.deadline ? "<b>" + M.fmtDate(c.deadline) + "</b>" + M.countdownHtml({ deadline: c.deadline }) : esc(tx("يُعلن لاحقًا", "Announced later")); }],
        ["✅", tx("تجهيز أوراقك", "Your documents"), function (c) { var f = fpById(c.fp); if (!f) return "—"; var d = f.items.filter(function (i) { return checks[i.id]; }).length; return '<div class="mep-progress"><i style="width:' + Math.round(d / f.items.length * 100) + '%"></i></div><small>' + d + " / " + f.items.length + "</small>"; }],
        ["", "", function (c) { return '<a class="mep-btn sm" href="' + esc(c.page) + '">' + esc(tx("التفاصيل", "Details")) + " ←</a>"; }]
      ];
      out.innerHTML = '<div class="mep-cmp-wrap"><table class="mep-cmp"><thead><tr><th></th>' + cols.map(function (c) { return "<th>" + esc(t(c.name)) + "</th>"; }).join("") + "</tr></thead><tbody>" +
        rows.map(function (r) { return '<tr><th scope="row">' + r[0] + " " + esc(r[1]) + "</th>" + cols.map(function (c) { return "<td>" + r[2](c) + "</td>"; }).join("") + "</tr>"; }).join("") +
        "</tbody></table></div>";
    }
    $$(".mep-cmp-pick input").forEach(function (inp) {
      inp.addEventListener("change", function () {
        var v = inp.value, i = sel.indexOf(v);
        if (inp.checked && i === -1) { if (sel.length >= 3) { inp.checked = false; alert(tx("يمكن مقارنة 3 منح كحد أقصى.", "You can compare up to 3.")); return; } sel.push(v); }
        if (!inp.checked && i !== -1) sel.splice(i, 1);
        inp.parentElement.classList.toggle("on", inp.checked);
        LS.set("mep-cmp", sel); draw();
      });
    });
    draw();
  }

  /* ---------- الرزنامة الأكاديمية ---------- */
  function renderCalendar() {
    var items = remindItems();
    var upcoming = items.filter(function (i) { var d = M.daysLeft(i.deadline); return d === null || d >= 0; });
    var html = M.banner({ ar: "الرزنامة الأكاديمية", en: "Academic Calendar" }, { ar: "كل مواعيد إغلاق التقديم في مكان واحد — مع تذكير على جوالك قبل الإغلاق بأسبوع.", en: "Every application deadline in one place — with a reminder on your phone one week before it closes." }) +
      '<div class="mep-wrap" style="margin-top:22px">' +
      (upcoming.length ? '<p style="text-align:center"><a class="mep-btn" href="' + icsHref(upcoming) + '" download="mep-deadlines.ics">📅 ' + esc(tx("أضف كل المواعيد إلى تقويمي", "Add all deadlines to my calendar")) + "</a></p>" : "") +
      '<div class="mep-timeline">' + items.map(function (it) {
        var d = parse(it.deadline), left = M.daysLeft(it.deadline);
        var past = left !== null && left < 0;
        return '<article class="mep-tl-item mep-fade' + (past ? " past" : "") + '">' +
          '<div class="mep-tl-date"><b>' + d.getDate() + "</b><span>" + d.toLocaleDateString(lang === "ar" ? "ar-EG-u-nu-latn" : "en-GB", { month: "short", year: "numeric" }) + "</span></div>" +
          '<div class="mep-tl-body"><h3><a href="' + esc(it.page) + '">' + esc(it.name) + "</a></h3>" +
          '<div class="mep-deadline" style="border:0;padding:0;margin:4px 0 10px"><span>📅 ' + M.fmtDate(it.deadline) + "</span>" + M.countdownHtml({ deadline: it.deadline }) + "</div>" +
          (past ? '<p class="mep-src">' + esc(tx("انتهى هذا الموعد — تابع إعلان الدورة القادمة.", "This deadline has passed — follow the next cycle's notice.")) + "</p>" : remindButtons(it)) +
          "</div></article>";
      }).join("") + "</div>" +
      '<section class="mep-section"><h3>ℹ️ ' + esc(tx("كيف يصلك التذكير؟", "How do reminders reach you?")) + "</h3><ul>" +
        "<li>" + esc(tx("«أضف إلى تقويم الجوال» ينزّل ملف تقويم (.ics) فيه تنبيهان: قبل الإغلاق بأسبوع وقبله بيوم. افتحه على الجوال واضغط «إضافة».", "“Add to phone calendar” downloads a calendar file (.ics) with two alerts: one week and one day before. Open it on your phone and tap “Add”.")) + "</li>" +
        "<li>" + esc(tx("«Google Calendar» يضيف حدث تذكير في يوم التنبيه نفسه؛ ويرسل لك Google إشعارًا أو بريدًا حسب إعدادات تقويمك.", "“Google Calendar” adds a reminder event on the alert day itself; Google notifies you or emails you according to your calendar settings.")) + "</li>" +
        "<li>" + esc(tx("«اطلب تذكيرًا عبر واتساب» يرسل طلبك إلى فريق المنصة ليذكّرك قبل الموعد.", "“Ask for a WhatsApp reminder” sends your request to the platform team, who will remind you before the deadline.")) + "</li>" +
      '</ul><p class="mep-note">' + esc(t(M.T.verifyWarn)) + "</p></section></div>";
    M.mount("calendar", html);
  }

  /* ---------- مكتبة النماذج ---------- */
  function renderTemplates() {
    var html = M.banner({ ar: "مكتبة النماذج الجاهزة", en: "Ready-made templates" }, { ar: "نماذج Word مجانية قابلة للتعديل: السيرة الذاتية الأكاديمية، الخطة الدراسية، خطاب الدافع، خطاب التوصية، ومراسلة المشرف.", en: "Free editable Word templates: academic CV, study plan, motivation letter, recommendation letter and an email to a supervisor." }) +
      '<div class="mep-wrap" style="margin-top:22px"><div class="mep-tpl-grid">' +
      D.templates.map(function (x) {
        return '<article class="mep-tpl mep-fade"><div class="ico">' + x.ico + "</div><h3>" + esc(t(x.name)) + "</h3><p>" + esc(t(x.desc)) + "</p>" +
          '<a class="mep-btn" href="../templates/' + esc(x.file) + '" download>⬇️ ' + esc(tx("تحميل Word", "Download Word")) + ' <small>.docx</small></a></article>';
      }).join("") + '</div><p class="mep-note">' + esc(tx("النماذج إرشادية: استبدل ما بين [الأقواس] ببياناتك واكتب بأسلوبك. لا تنسخ النص كما هو — اللجان تميّز الخطابات المنسوخة.", "Templates are guides: replace everything in [brackets] with your details and write in your own words. Committees recognise copied letters.")) + "</p></div>";
    M.mount("templates", html);
  }

  /* ---------- خريطة الجامعات ---------- */
  function renderMap() {
    var html = M.banner({ ar: "خريطة الجامعات التفاعلية", en: "Interactive universities map" }, { ar: "اضغط على مدينة لترى جامعاتها والمنح والأدلة المرتبطة بها.", en: "Tap a city to see its universities and the related scholarships and guides." }) +
      '<div class="mep-wrap" style="margin-top:22px">' +
      '<div class="mep-map-filter">' + [["all", tx("الكل", "All")], ["china", tx("الصين", "China")], ["me", tx("الشرق الأوسط", "Middle East")], ["other", tx("دول أخرى", "Other countries")]].map(function (f, i) {
        return '<button class="mep-chip' + (i === 0 ? " on" : "") + '" data-r="' + f[0] + '">' + esc(f[1]) + "</button>"; }).join("") + "</div>" +
      '<div class="mep-map-layout"><div id="mepMap" class="mep-map" role="application" aria-label="map"></div><div class="mep-map-list" id="mepMapList"></div></div>' +
      '<p class="mep-note">' + esc(tx("الجامعات المعروضة أمثلة لجامعات تستقبل طلابًا دوليين في كل مدينة — تحقق من شروط كل جامعة ومنحة من مصدرها الرسمي.", "Universities shown are examples that accept international students in each city — verify each university's and scholarship's terms at the official source.")) + "</p></div>";
    M.mount("map", html);
    function popup(c) {
      return '<div class="mep-pop"><h4>' + esc(t(c.city)) + " — " + esc(t(c.country)) + "</h4><b>" + esc(tx("الجامعات", "Universities")) + "</b><ul>" +
        c.unis.map(function (u) { return "<li>" + esc(t(u)) + "</li>"; }).join("") + "</ul><b>" + esc(tx("المنح والأدلة", "Scholarships & guides")) + "</b><ul>" +
        c.links.map(function (l) { return '<li><a href="../' + esc(l.href) + '">' + esc(t(l.label)) + "</a></li>"; }).join("") + "</ul></div>";
    }
    var list = $("#mepMapList");
    list.innerHTML = D.mapCities.map(function (c) {
      return '<button class="mep-map-item" data-id="' + esc(c.id) + '" data-r="' + esc(c.region) + '"><b>📍 ' + esc(t(c.city)) + "</b><span>" + esc(t(c.country)) + " · " + c.unis.length + " " + esc(tx("جامعات", "universities")) + "</span></button>";
    }).join("");
    var map = null, markers = {};
    function load(cb) {
      if (window.L) return cb();
      var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "vendor/leaflet/leaflet.css"; document.head.appendChild(css);
      var s = document.createElement("script"); s.src = "vendor/leaflet/leaflet.js"; s.onload = cb;
      s.onerror = function () { $("#mepMap").innerHTML = '<div class="mep-empty">' + esc(tx("تعذر تحميل الخريطة — تحقق من الاتصال. القائمة بجانبها تعمل.", "The map could not load — check your connection. The list still works.")) + "</div>"; };
      document.head.appendChild(s);
    }
    load(function () {
      map = window.L.map("mepMap", { scrollWheelZoom: false }).setView([36, 75], 3);
      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 12, attribution: "© OpenStreetMap" }).addTo(map);
      var icon = window.L.divIcon({ className: "mep-pin", html: "<i></i>", iconSize: [22, 22], iconAnchor: [11, 11] });
      D.mapCities.forEach(function (c) {
        markers[c.id] = window.L.marker([c.lat, c.lng], { icon: icon, title: t(c.city) }).addTo(map).bindPopup(popup(c), { maxWidth: 280 });
      });
    });
    $$(".mep-map-item", list).forEach(function (b) {
      b.addEventListener("click", function () {
        var c = D.mapCities.filter(function (x) { return x.id === b.getAttribute("data-id"); })[0];
        if (map && markers[c.id]) { map.flyTo([c.lat, c.lng], 6, { duration: .8 }); markers[c.id].openPopup(); $("#mepMap").scrollIntoView({ behavior: "smooth", block: "center" }); }
        else { b.insertAdjacentHTML("afterend", popup(c)); }
      });
    });
    $$(".mep-map-filter .mep-chip").forEach(function (f) {
      f.addEventListener("click", function () {
        $$(".mep-map-filter .mep-chip").forEach(function (x) { x.classList.remove("on"); }); f.classList.add("on");
        var r = f.getAttribute("data-r"), pts = [];
        D.mapCities.forEach(function (c) {
          var show = r === "all" || c.region === r;
          var btn = $('.mep-map-item[data-id="' + c.id + '"]'); if (btn) btn.style.display = show ? "" : "none";
          if (map && markers[c.id]) { if (show) { markers[c.id].addTo(map); pts.push([c.lat, c.lng]); } else markers[c.id].remove(); }
        });
        if (map && pts.length) map.fitBounds(pts, { padding: [30, 30], maxZoom: 6 });
      });
    });
  }

  /* ---------- الحساب ---------- */
  function signIn(u) {
    ["mep-favs", "mep-checks"].forEach(function (base) {
      var anon = LS.get(base, null), key = base + ":" + u.sub, mine = LS.get(key, null);
      if (anon) {
        if (Array.isArray(anon)) { mine = mine || []; anon.forEach(function (x) { if (mine.indexOf(x) === -1) mine.push(x); }); }
        else { mine = mine || {}; Object.keys(anon).forEach(function (k) { mine[k] = anon[k]; }); }
        LS.set(key, mine);
      }
    });
    LS.set("meep:session", u);
    location.reload();
  }
  function signOut() {
    try { localStorage.removeItem("meep:session"); } catch (e) { }
    if (window.google && google.accounts) google.accounts.id.disableAutoSelect();
    location.reload();
  }
  function decodeJwt(tok) {
    try { var b = tok.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"); return JSON.parse(decodeURIComponent(atob(b).split("").map(function (c) { return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2); }).join(""))); } catch (e) { return null; }
  }
  function renderAccount() {
    var u = M.sessUser();
    var html = M.banner({ ar: "حسابي", en: "My account" }, { ar: "منحك المفضلة، تقدّم أوراقك، وتقدّمك في أكاديمية CSCA — في مكان واحد.", en: "Your favorite scholarships, document progress and CSCA academy progress — in one place." }) + '<div class="mep-wrap" style="margin-top:22px">';
    if (!u) {
      html += '<section class="mep-section mep-auth"><h3>👤 ' + esc(tx("تسجيل دخول الطلاب", "Student sign-in")) + "</h3>" +
        "<p>" + esc(tx("سجّل الدخول لتذاكر في أكاديمية CSCA وتحفظ منحك المفضلة وتقدّمك على حسابك. الحساب نفسه يعمل في الموقع والأكاديمية.", "Sign in to study in the CSCA academy and keep your favorite scholarships and progress on your account. One account works across the site and the academy.")) + "</p>" +
        '<div id="gbtn" style="margin:14px 0"></div>' +
        '<div id="localBox" hidden><p class="mep-src">' + esc(tx("ريثما يُفعَّل الدخول بحساب Google، ادخل باسمك (يُستخدم في شهادات الإنجاز). تُحفظ بياناتك على هذا الجهاز.", "Until Google sign-in is enabled, enter with your name (used on completion certificates). Your data is saved on this device.")) + "</p>" +
        '<div class="mep-auth-row"><input id="nameIn" type="text" maxlength="60" placeholder="' + esc(tx("اسمك الكامل", "Your full name")) + '"><button class="mep-btn" id="nameGo">' + esc(tx("دخول", "Enter")) + "</button></div></div></section>";
    } else {
      var acad = LS.get("meep:u:" + u.sub, null) || {};
      var solved = Object.keys(acad.ans || {}).length;
      var favs = LS.get(M.userKey("mep-favs"), []);
      var checks = LS.get(M.userKey("mep-checks"), {});
      var allNames = {};
      D.opportunities.forEach(function (o) { allNames[o.id] = { name: t(o.name), page: "china-language.html#" + o.id }; });
      D.compare.forEach(function (c) { allNames[c.id] = { name: t(c.name), page: c.page }; });
      html += '<section class="mep-section mep-profile"><div class="row">' +
        (u.picture ? '<img src="' + esc(u.picture) + '" alt="" referrerpolicy="no-referrer">' : '<span class="av">' + esc(String(u.name || "?").charAt(0)) + "</span>") +
        "<div><h3 style='margin:0'>" + esc(u.name) + "</h3><span class='mep-src'>" + esc(u.email || tx("حساب محلي على هذا الجهاز", "Local account on this device")) + "</span></div>" +
        '<button class="mep-btn ghost sm" id="outBtn">' + esc(tx("تسجيل الخروج", "Sign out")) + "</button></div></section>" +
        '<div class="mep-acct-grid">' +
        '<section class="mep-section"><h3>❤ ' + esc(tx("منحي المفضلة", "My favorites")) + "</h3>" +
          (favs.length ? "<ul>" + favs.map(function (id) { var n = allNames[id]; return n ? '<li><a href="' + esc(n.page) + '">' + esc(n.name) + "</a></li>" : ""; }).join("") + "</ul>"
            : '<p class="mep-src">' + esc(tx("لا توجد منح مفضلة بعد — اضغط ♡ على بطاقة أي منحة.", "No favorites yet — tap ♡ on any scholarship card.")) + ' <a href="china-language.html">' + esc(tx("تصفح", "Browse")) + "</a></p>") + "</section>" +
        '<section class="mep-section"><h3>✅ ' + esc(tx("تجهيز الأوراق", "Document progress")) + "</h3>" +
          D.compare.map(function (c) { var f = fpById(c.fp); if (!f) return ""; var d = f.items.filter(function (i) { return checks[i.id]; }).length;
            return '<a class="mep-mini" href="' + esc(c.page) + '"><span>' + esc(t(c.name)) + '</span><div class="mep-progress"><i style="width:' + Math.round(d / f.items.length * 100) + '%"></i></div><small>' + d + "/" + f.items.length + "</small></a>"; }).join("") + "</section>" +
        '<section class="mep-section"><h3>📚 ' + esc(tx("أكاديمية CSCA", "CSCA academy")) + "</h3>" +
          '<p style="font-size:1.6rem;margin:4px 0;font-weight:800;color:var(--mep-wine)">' + solved + " / " + D.stats.questions + "</p><p class='mep-src'>" + esc(tx("سؤالًا حللته · ", "questions solved · ")) + (acad.xp || 0) + " XP</p>" +
          '<a class="mep-btn sm" href="../csca/">' + esc(tx("تابع المذاكرة", "Continue studying")) + ' ←</a> <a class="mep-btn sm ghost" href="../csca/#/certs">🏅 ' + esc(tx("شهاداتي", "My certificates")) + "</a></section>" +
        "</div>";
    }
    html += "</div>";
    M.mount("account", html);
    if (u) { $("#outBtn").addEventListener("click", signOut); return; }
    var CFG = window.MEEP_CONFIG || {};
    if (CFG.googleClientId) {
      var init = function () {
        google.accounts.id.initialize({ client_id: CFG.googleClientId, ux_mode: "popup", auto_select: false, callback: function (r) { var p = decodeJwt(r.credential); if (p) signIn({ sub: p.sub, name: p.name || p.email, email: p.email, picture: p.picture }); } });
        google.accounts.id.renderButton($("#gbtn"), { theme: "filled_blue", size: "large", shape: "pill", text: "continue_with", locale: lang });
      };
      if (window.google && google.accounts) init();
      else { var s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.async = true; s.onload = init; document.head.appendChild(s); }
    } else {
      $("#gbtn").innerHTML = '<button class="mep-btn" disabled style="opacity:.55">G&nbsp; ' + esc(tx("الدخول بحساب Google (قريبًا)", "Sign in with Google (soon)")) + "</button>";
    }
    if (!CFG.googleClientId || CFG.allowPreviewWithoutGoogle) {
      $("#localBox").hidden = false;
      var go = function () {
        var n = $("#nameIn").value.trim(); if (n.length < 2) { $("#nameIn").focus(); return; }
        var sub = LS.get("mep-local-id", null) || ("local-" + Math.random().toString(36).slice(2, 10));
        LS.set("mep-local-id", sub);
        signIn({ sub: sub, name: n, email: "", picture: "", preview: true });
      };
      $("#nameGo").addEventListener("click", go);
      $("#nameIn").addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
    }
  }

  /* ---------- أقسام الصفحة الرئيسية ---------- */

  /* ---------- منحة الأسبوع ---------- */
  function featuredPick() {
    var F = D.featured; if (!F || !F.items || !F.items.length) return null;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var open = F.items.filter(function (x) { return !x.deadline || parse(x.deadline) >= today; });
    if (!open.length) return null;
    if (F.pin) { var p = open.filter(function (x) { return x.id === F.pin; })[0]; if (p) return p; }
    var week = Math.floor((today.getTime() - Date.UTC(2026, 0, 5)) / 6048e5);
    return open[((week % open.length) + open.length) % open.length];
  }
  function featuredHtml() {
    var f = featuredPick(); if (!f) return "";
    var left = f.deadline ? M.daysLeft(f.deadline) : null;
    return '<article class="mep-feat mep-fade' + (f.img ? " has-ph" : "") + '">' + (f.img ? '<img class="mep-feat-ph" src="' + esc((window.MEP_NAV_BASE || "") + f.img) + '" alt="" loading="lazy" decoding="async">' : "") +
      '<div class="mep-feat-top"><span class="mep-feat-badge">' + (window.MEPICON ? MEPICON.svg("star") + " " : "") + esc(tx("منحة الأسبوع المميزة", "Scholarship of the Week")) + "</span>" +
      (left != null ? '<span class="mep-feat-left">' + (window.MEPICON ? MEPICON.svg("timer") + " " : "") + esc(left > 0 ? tx("يغلق بعد " + left + " يوم", left + " days left") : tx("يغلق اليوم", "Closes today")) + "</span>" : "") + "</div>" +
      '<div class="mep-feat-body"><span class="mep-feat-flag">' + f.flag + "</span><div>" +
      "<h3>" + esc(t(f.name)) + "</h3><p class=\"mep-feat-tag\">" + esc(t(f.tag)) + "</p></div></div>" +
      '<ul class="mep-feat-perks">' + f.perks.map(function (x) { return "<li>" + (window.MEPICON ? MEPICON.svg("check") + " " : "") + esc(t(x)) + "</li>"; }).join("") + "</ul>" +
      '<div class="mep-feat-foot"><a class="mep-btn" href="' + esc(f.page) + '">' + esc(tx("التفاصيل وطريقة التقديم ←", "Details & how to apply →")) + "</a>" +
      (f.deadline ? "<small>" + esc(tx("آخر موعد: ", "Deadline: ") + M.fmtDate(f.deadline)) + "</small>" : "") + "</div></article>";
  }
  /* أرقام الدليل الحيّة: تُحسب من جدول catalog_items (نفس مصدر صفحة «استكشف» فتتطابق الأرقام)
     وتحل محل القيم الاحتياطية في data.js. أي فشل في الاتصال = تبقى القيم الاحتياطية بصمت. */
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
  function liveCatalogCounts(done) {
    var C = window.MEEF_CONFIG || {};
    if (!C.supabaseUrl || !C.supabaseAnonKey || !window.fetch) return;
    getAll(C.supabaseUrl + "/rest/v1/catalog_items?select=kind,country&published=eq.true&order=kind.asc,slug.asc", { apikey: C.supabaseAnonKey }, 12000)
      .then(function (rows) {
        rows = (window.MEPPOLICY ? MEPPOLICY.clean(rows) : rows);
        if (!rows || !rows.length) return;
        var n = {}, ctry = {};
        rows.forEach(function (r) { n[r.kind] = (n[r.kind] || 0) + 1; if (r.kind === "university" && r.country) ctry[r.country] = 1; });
        done({ universities: n.university || 0, countries: Object.keys(ctry).length, courses: n.course || 0, scholarships: n.scholarship || 0, majors: n.major || 0, tests: n.test || 0 });
      })
      .catch(function () {});
  }
  function homeExtras() {
    afterMount("opportunities/");
    var fe = $("#mepFeatured"); if (fe) fe.innerHTML = featuredHtml();
    var st = $("#mepStats");
    if (st) {
      // 12 بطاقة: صفّان من 6 على الشاشات العريضة، و4 صفوف من 3 على التابلت، و6 صفوف من 2 على الجوال — دائمًا متوازنة
      // كل صف: [المفتاح، الرقم، الوصف، بادئة، لاحقة]
      var nums = [
        ["universities", D.stats.universities, tx("جامعة في دليل الجامعات", "universities in the directory"), "+"],
        ["countries", D.stats.countries, tx("دولة دراسية", "study countries"), ""],
        ["courses", D.stats.courses, tx("دورة مجانية", "free courses"), "+"],
        ["scholarships", D.stats.scholarships, tx("منحة دراسية في الدليل", "scholarships in the directory"), "+"],
        ["questions", D.stats.questions, tx("سؤال تدريبي في أكاديمية CSCA", "CSCA practice questions"), "+"],
        ["exchange", D.stats.exchange, tx("سؤال في امتحان التبادل الثقافي", "Cultural Exchange exam questions"), "+"],
        ["cities", D.mapCities.length, tx("مدينة جامعية على الخريطة", "university cities on the map"), ""],
        ["guides", D.stats.guides, tx("دليل بسؤال وجواب", "Q&A guides"), ""],
        ["majors", D.stats.majors, tx("تخصصات مشروحة", "majors explained"), ""],
        ["tests", D.stats.tests, tx("اختبارات مشروحة", "tests explained"), ""],
        ["templates", D.templates.length, tx("نماذج Word جاهزة", "ready Word templates"), ""],
        ["free", 100, tx("شروحات ومحتوى مجاني", "free lessons & content"), "", "%"]
      ];
      // طالب مستفيد: يظهر فقط عند إدخال رقم حقيقي، ويحل محل بطاقة المواد ليبقى العدد 12 والشبكة متوازنة
      if (D.stats.students > 0) nums.splice(5, 1, ["students", D.stats.students, tx("طالب مستفيد", "students helped"), "+"]);
      st.innerHTML = nums.map(function (n) { return '<div class="mep-stat"><b data-k="' + n[0] + '" data-to="' + n[1] + '" data-p="' + n[3] + '" data-s="' + (n[4] || "") + '">' + n[3] + "0" + (n[4] || "") + "</b><span>" + esc(n[2]) + "</span></div>"; }).join("");
      // أرقام الواجهة: أربعة من نفس المصدر (تتحدّث معًا من قاعدة البيانات)
      var hs = $("#mhStats");
      if (hs) hs.innerHTML = nums.filter(function (n) { return ["universities", "countries", "scholarships", "questions"].indexOf(n[0]) > -1; })
        .map(function (n) { var ic = { universities: "landmark", countries: "grad", scholarships: "file", questions: "book" }[n[0]];
          return '<div class="mh-stat">' + (window.MEPICON ? '<span class="mh-si">' + MEPICON.svg(ic) + "</span>" : "") + '<div><b data-k="' + n[0] + '" data-to="' + n[1] + '" data-p="' + n[3] + '" data-s="">' + n[3] + "0</b><span>" + esc(n[2]) + "</span></div></div>"; }).join("");
      var ran = false;
      // يعدّ من القيمة المعروضة حاليًا إلى الهدف (data-to)؛ يُستدعى ثانيةً إن وصلت الأرقام الحيّة بعد بدء العدّ
      var count = function (b, ms) {
        var to = +b.getAttribute("data-to"), p = b.getAttribute("data-p") || "", sf = b.getAttribute("data-s") || "", from = b._v || 0, t0 = null, id = b._id = (b._id || 0) + 1;
        var step = function (ts) {
          if (id !== b._id) return;                       // بدأ عدّ أحدث
          if (!t0) t0 = ts;
          var k = Math.min(1, (ts - t0) / ms);
          b._v = from + (to - from) * (1 - Math.pow(1 - k, 3));
          b.textContent = p + Math.round(b._v).toLocaleString("en-US") + sf;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };
      var heroB = function () { return hs ? $$("b[data-to]", hs) : []; };
      heroB().forEach(function (b) { count(b, 1600); });
      var run = function () { ran = true; $$("b[data-to]", st).forEach(function (b) { count(b, 1400); }); };
      if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { run(); io.disconnect(); } }); io.observe(st); } else run();
      liveCatalogCounts(function (c) {
        Object.keys(c).forEach(function (k) {
          if (!(c[k] > 0)) return;                        // لا نستبدل القيمة الاحتياطية بصفر
          var b = $('b[data-k="' + k + '"]', st);
          if (b) { b.setAttribute("data-to", c[k]); if (ran) count(b, 900); }
          heroB().forEach(function (h) { if (h.getAttribute("data-k") === k) { h.setAttribute("data-to", c[k]); count(h, 900); } });
        });
      });
    }
    var fq = $("#mepFaq");
    if (fq) fq.innerHTML = D.faq.map(function (f) { return '<details class="mep-faq-item"><summary>' + esc(t(f.q)) + "</summary><p>" + esc(t(f.a)) + "</p></details>"; }).join("");
    var ts = $("#mepTesti");
    if (ts) {
      var share = "https://wa.me/" + D.contact.whatsapp + "?text=" + encodeURIComponent(tx("مرحبًا، أحب أشارك تجربتي مع منصة الشرق الأوسط التعليمية: ", "Hello, I'd like to share my experience with the Middle East Educational Platform: "));
      ts.innerHTML = (D.testimonials.length
        ? '<div class="mep-testi-grid">' + D.testimonials.map(function (x) { return '<figure class="mep-testi"><blockquote>“' + esc(t(x.text)) + '”</blockquote><figcaption><b>' + esc(x.name) + "</b>" + (x.from ? " — " + esc(x.from) : "") + (x.program ? "<small>" + esc(t(x.program)) + "</small>" : "") + "</figcaption></figure>"; }).join("") + "</div>"
        : '<div class="mep-empty"><div class="big">' + (window.MEPICON ? MEPICON.svg("msg") : "") + '</div><p>' + esc(tx("كن أول من يشارك تجربته! استفدت من المنصة أو حصلت على قبول؟ أرسل لنا قصتك لننشرها هنا بإذنك.", "Be the first to share! Did the platform help you or did you get admitted? Send us your story and we'll publish it here with your permission.")) + "</p></div>") +
        '<p style="text-align:center;margin-top:14px"><a class="mep-btn ghost" href="' + esc(share) + '" target="_blank" rel="noopener">' + (window.MEPICON ? MEPICON.svg("msg") + " " : "") + esc(tx("شارك تجربتك عبر واتساب", "Share your experience on WhatsApp")) + "</a></p>";
    }
  }


  /* ---------- من نحن ---------- */
  function renderAbout() {
    var c = D.contact;
    var steps = [
      ["🔎", tx("من المصدر الرسمي أولًا", "Official source first"), tx("نأخذ الشروط والمواعيد والمزايا من موقع الجهة المانحة أو الجامعة أو الوزارة نفسها، ونضع رابط المصدر في كل صفحة لتتأكد بنفسك.", "We take requirements, deadlines and benefits from the provider's, university's or ministry's own site, and link the source on every page so you can check it yourself.")],
      ["📅", tx("تاريخ التحقق ظاهر", "Visible check date"), tx("كل منحة تحمل شارة «تم التحقق من المصدر الرسمي» مع تاريخ آخر مراجعة. وما لم يصدر إعلانه الرسمي بعد نكتب عليه بوضوح: «بانتظار الإعلان الرسمي».", "Every scholarship shows a “Verified with official source” badge with its last check date. Anything without an official notice yet is clearly marked “Awaiting official notice”.")],
      ["🚫", tx("لا وعود بقبول مضمون", "No guaranteed admission"), tx("لا نبيع قبولات ولا نَعِد بنتيجة. القرار النهائي دائمًا للجهة المانحة، ودورنا أن نوصلك للمعلومة الصحيحة ونساعدك على تجهيز ملف قوي.", "We don't sell admissions or promise outcomes. The final decision is always the provider's; our role is to get you accurate information and help you build a strong file.")],
      ["🔁", tx("تحديث مستمر", "Continuous updates"), tx("نراجع الصفحات عند صدور إعلانات جديدة، وإذا وجدت معلومة قديمة أو خاطئة راسلنا على واتساب ونصحّحها فورًا.", "We review pages when new notices come out. If you find outdated or wrong information, message us on WhatsApp and we'll fix it right away.")]
    ];
    var offers = [
      ["🎓", tx("فرص ومنح موثقة", "Verified opportunities"), "index.html"],
      ["🧮", tx("أكاديمية CSCA — أكثر من 10,000 سؤال", "CSCA academy — 10,000+ questions"), "../csca/"],
      ["📚", tx("مكتبة أدلة سؤال وجواب", "Q&A guides library"), "../scholarships/"],
      ["📋", tx("ملف المنحة وقوائم التحقق", "Scholarship file & checklists"), "file-prep.html"],
      ["📝", tx("نماذج Word جاهزة", "Ready Word templates"), "templates.html"],
      ["🤖", tx("المستشار الذكي للتخصصات", "Smart majors advisor"), "#advisor"]
    ];
    var phone = c.phone ? String(c.phone).split(" ").join("") : "";
    var html = M.banner({ ar: "من نحن", en: "About us" }, { ar: "منصة عربية مجانية تساعد الطلاب على الوصول إلى المنح الدراسية بثقة", en: "A free Arabic platform helping students reach scholarships with confidence" }) +
      '<div class="mep-wrap mep-about">' +
      '<section class="mep-section mep-fade"><h3>🌟 ' + esc(tx("رسالتنا", "Our mission")) + "</h3><p>" +
      esc(tx("وُلدت منصة الشرق الأوسط التعليمية من حاجة حقيقية: معلومات المنح متفرقة، وكثير منها قديم أو مضلل، والطلاب يدفعون أحيانًا لمكاتب مقابل معلومات متاحة مجانًا. هدفنا أن يجد كل طالب عربي — وخاصة في اليمن والمنطقة — طريقه إلى الدراسة الجامعية في الخارج بمعلومة صحيحة وأدوات عملية، ومجانًا بالكامل.",
        "The Middle East Educational Platform grew out of a real need: scholarship information is scattered, often outdated or misleading, and students sometimes pay agencies for information that is freely available. Our goal is for every Arab student — especially in Yemen and the region — to find their way to university abroad with accurate information and practical tools, completely free.")) + "</p></section>" +
      '<section class="mep-section mep-fade"><h3>🛡️ ' + esc(tx("كيف نتحقق من المعلومات؟", "How do we verify information?")) + '</h3><div class="mep-about-grid">' +
      steps.map(function (x) { return '<div class="mep-about-card"><span class="ico">' + x[0] + "</span><b>" + esc(x[1]) + "</b><p>" + esc(x[2]) + "</p></div>"; }).join("") + "</div></section>" +
      '<section class="mep-section mep-fade"><h3>🧰 ' + esc(tx("ماذا نقدّم؟", "What do we offer?")) + '</h3><div class="mep-about-links">' +
      offers.map(function (x) { return '<a href="' + x[2] + '"' + (x[2] === "#advisor" ? ' data-adv="1"' : "") + "><span>" + x[0] + "</span>" + esc(x[1]) + "</a>"; }).join("") + "</div>" +
      '<p class="mep-note">' + esc(tx("كل محتوى المنصة مجاني. لا نطلب أي رسوم مقابل المعلومات أو التقديم، واحذر ممن يطلب منك مالًا باسم المنصة.", "All platform content is free. We never charge for information or applications — beware of anyone asking you for money in the platform's name.")) + "</p></section>" +
      '<section class="mep-section mep-fade"><h3>💬 ' + esc(tx("تواصل معنا", "Contact us")) + "</h3><p>" +
      esc(tx("عندك سؤال، أو وجدت معلومة تحتاج تصحيحًا، أو تريد مشاركة قصة قبولك؟ يسعدنا تواصلك.", "Have a question, found something to correct, or want to share your admission story? We'd love to hear from you.")) + "</p>" +
      '<div class="mep-card-foot"><a class="mep-btn" href="https://wa.me/' + esc(c.whatsapp) + '" target="_blank" rel="noopener">' + (window.MEPICON ? MEPICON.svg("msg") + " " : "") + esc(tx("راسلنا على واتساب", "Message us on WhatsApp")) + "</a>" +
      (c.telegram ? '<a class="mep-btn ghost" href="' + esc(c.telegram) + '" target="_blank" rel="noopener noreferrer">✈️ ' + esc(tx("قناتنا على تلجرام", "Our Telegram channel")) + "</a>" : "") +
      (phone ? '<a class="mep-btn ghost" href="tel:' + esc(phone) + '">📞 ' + esc(c.phone) + "</a>" : "") + "</div></section>" +
      "</div>";
    M.mount("about", html);
    Array.prototype.forEach.call(document.querySelectorAll("[data-adv]"), function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); var f = document.querySelector(".adv-fab"); if (f) f.click(); });
    });
  }

  window.MEPX = { afterMount: afterMount, remindBlock: remindBlock, checklistBlock: checklistBlock, bindDetail: bindDetail, homeExtras: homeExtras };
  M.renderCompare = renderCompare; M.renderCalendar = renderCalendar; M.renderTemplates = renderTemplates; M.renderMap = renderMap; M.renderAccount = renderAccount; M.renderAbout = renderAbout;
})();
