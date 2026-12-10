/* ============================================================
   أدوات الطالب في قسم «استكشف ← أدوات الذكاء الاصطناعي»
   1) أدوات مدمجة (حاسبات ومخطِّطات) تعمل على جهاز الطالب ولا ترسل شيئًا لأي جهة.
   2) قوالب أوامر: تُبنى من حقول في قاعدة البيانات (meta.fields + meta.tpl) وتنتج نص أمر
      يُنسخ أو يُفتح في مساعد ذكاء اصطناعي يختاره الطالب. المنصة نفسها لا تستدعي أي خدمة ذكاء اصطناعي.
   يُستدعى من explore.js عبر window.MEEP_AI.mount(item, container).
   ============================================================ */
(function () {
  "use strict";
  var M = window.MEP;
  if (!M) return;
  var lang = M.lang, LS = M.LS;
  function X(ar, en) { return lang === "en" ? en : ar; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function nf(n, d) { if (!isFinite(n)) return "—"; try { return Number(n).toLocaleString(lang === "en" ? "en-US" : "ar-EG-u-nu-latn", { maximumFractionDigits: d == null ? 2 : d }); } catch (e) { return String(n); } }
  function val(root, id) { var e = $("#" + id, root); return e ? parseFloat(String(e.value).replace(",", ".")) : NaN; }
  function pos(v) { return isFinite(v) ? v : 0; }
  function on(root, sel, ev, fn) { $$(sel, root).forEach(function (e) { e.addEventListener(ev, fn); }); }
  function num(id, label, o) {
    o = o || {};
    return '<label>' + esc(label) + '<input id="' + id + '" type="number" inputmode="decimal"' + (o.min != null ? ' min="' + o.min + '"' : "") + (o.max != null ? ' max="' + o.max + '"' : "") + (o.step ? ' step="' + o.step + '"' : "") + ' value="' + (o.v == null ? "" : o.v) + '"' + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : "") + "></label>";
  }
  function sel(id, label, opts, cur) {
    return '<label>' + esc(label) + '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(cur) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select></label>";
  }
  function out(id) { return '<p class="ex-result ai-out" id="' + id + '" role="status" aria-live="polite">—</p>'; }
  function fmtDate(d) { try { return d.toLocaleDateString(lang === "en" ? "en-GB" : "ar-EG-u-nu-latn", { year: "numeric", month: "short", day: "numeric" }); } catch (e) { return d.toISOString().slice(0, 10); } }
  function daysBetween(a, b) { return Math.round((b.getTime() - a.getTime()) / 86400000); }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function parseDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }

  var TOOLS = {};

  /* ---------- حاسبة المعدل التراكمي ---------- */
  var LETTERS = ["A+", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D+", "D", "F"];
  var SCALE = {
    "4": [4, 4, 3.7, 3.3, 3, 2.7, 2.3, 2, 1.7, 1.3, 1, 0],
    "5": [5, 4.75, null, 4.5, 4, null, 3.5, 3, null, 2.5, 2, null]
  };
  TOOLS["gpa-calc"] = function (root) {
    root.innerHTML = '<div class="ex-calc">' + sel("sc", X("المقياس", "Scale"), [["4", "4.0"], ["5", "5.0"]], "4") + "</div>" +
      '<p class="ex-sub">' + esc(X("اختر التقدير لتظهر نقاطه، أو اكتب النقاط يدويًا لتطابق جدول جامعتك (الجداول تختلف بين الجامعات، وبعض التقديرات تُترك فارغة في مقياس 5.0).", "Pick a grade to fill its points, or type the points to match your university's table (tables differ, and some grades are left blank on the 5.0 scale).")) + "</p>" +
      '<div id="rows" class="ai-rows"></div><div class="ai-actions"><button type="button" class="mep-btn ghost sm" id="add">+ ' + esc(X("أضف مادة", "Add a course")) + "</button></div>" + out("res");
    var rows = $("#rows", root);
    function addRow(n) {
      var d = document.createElement("div"); d.className = "ai-row";
      d.innerHTML = '<input class="nm" type="text" placeholder="' + esc(X("المادة", "Course") + " " + n) + '" aria-label="' + esc(X("اسم المادة", "Course name")) + '">' +
        '<input class="cr" type="number" inputmode="decimal" min="0" step="0.5" placeholder="' + esc(X("الساعات", "Credits")) + '" aria-label="' + esc(X("الساعات المعتمدة", "Credit hours")) + '">' +
        '<select class="gr" aria-label="' + esc(X("التقدير", "Grade")) + '"><option value="">' + esc(X("التقدير", "Grade")) + "</option>" + LETTERS.map(function (l, i) { return '<option value="' + i + '">' + l + "</option>"; }).join("") + "</select>" +
        '<input class="pt" type="number" inputmode="decimal" min="0" step="0.01" placeholder="' + esc(X("النقاط", "Points")) + '" aria-label="' + esc(X("النقاط", "Grade points")) + '">' +
        '<button type="button" class="ai-x" aria-label="' + esc(X("حذف", "Remove")) + '">×</button>';
      rows.appendChild(d);
    }
    function fill() { var s = SCALE[$("#sc", root).value]; $$(".ai-row", rows).forEach(function (r) { var g = $(".gr", r).value; if (g !== "") $(".pt", r).value = s[+g]; }); }
    function calc() {
      var tp = 0, tc = 0, n = 0;
      $$(".ai-row", rows).forEach(function (r) { var c = parseFloat($(".cr", r).value), p = parseFloat($(".pt", r).value); if (isFinite(c) && c > 0 && isFinite(p)) { tp += c * p; tc += c; n++; } });
      $("#res", root).textContent = tc ? X("المعدل: ", "GPA: ") + nf(tp / tc) + " · " + X("مجموع الساعات: ", "Total credits: ") + nf(tc) + " · " + X("المواد: ", "Courses: ") + n : "—";
    }
    for (var i = 1; i <= 5; i++) addRow(i);
    $("#add", root).addEventListener("click", function () { addRow($$(".ai-row", rows).length + 1); });
    rows.addEventListener("input", function (e) { if (e.target.classList.contains("gr")) { var s = SCALE[$("#sc", root).value], r = e.target.parentNode; if (e.target.value !== "") $(".pt", r).value = s[+e.target.value]; } calc(); });
    rows.addEventListener("click", function (e) { if (e.target.classList.contains("ai-x")) { e.target.parentNode.remove(); calc(); } });
    $("#sc", root).addEventListener("change", function () { fill(); calc(); });
  };

  /* ---------- مخطِّط رفع المعدل ---------- */
  TOOLS["gpa-planner"] = function (root) {
    root.innerHTML = '<div class="ex-calc">' + num("cur", X("معدلك التراكمي الحالي", "Current cumulative GPA"), { step: "0.01", min: 0 }) + num("done", X("الساعات المنجزة", "Credits completed"), { min: 0 }) +
      num("left", X("الساعات المتبقية", "Credits remaining"), { min: 1 }) + num("tgt", X("المعدل المستهدف", "Target GPA"), { step: "0.01", min: 0 }) + num("max", X("أعلى معدل في مقياسك", "Top of your scale"), { v: 4, step: "0.01", min: 1 }) + "</div>" + out("res");
    function calc() {
      var cur = val(root, "cur"), done = val(root, "done"), left = val(root, "left"), tgt = val(root, "tgt"), mx = val(root, "max");
      var el = $("#res", root);
      if (![cur, done, left, tgt].every(isFinite) || left <= 0) { el.textContent = "—"; return; }
      var need = (tgt * (done + left) - cur * done) / left;
      if (need > (isFinite(mx) ? mx : 4) + 1e-9) el.textContent = X("الهدف غير ممكن حسابيًا بهذه الساعات المتبقية: تحتاج ", "Not reachable with the remaining credits: you would need ") + nf(need) + X(" وهو أعلى من مقياسك.", ", above your scale.");
      else if (need <= 0) el.textContent = X("حققت الهدف بالفعل، ويكفي ألا ينخفض معدلك كثيرًا.", "You already meet the target; just avoid a big drop.");
      else el.textContent = X("تحتاج معدلًا لا يقل عن ", "You need an average of at least ") + nf(need) + X(" في الساعات المتبقية.", " over the remaining credits.");
    }
    on(root, "input", "input", calc);
  };

  /* ---------- محوّل النسبة ---------- */
  TOOLS["grade-converter"] = function (root) {
    root.innerHTML = '<div class="ex-calc">' + num("p", X("النسبة المئوية", "Percentage"), { min: 0, max: 100, step: "0.1", ph: "85" }) + "</div>" + out("res") +
      '<p class="ex-sub">' + esc(X("تحويل خطي تقريبي، والحرف تقدير شائع في الجامعات الأمريكية. الجامعات تعتمد جداولها الخاصة، فاستخدمه للتقدير فقط.", "A rough linear conversion; the letter is a common US-style estimate. Universities use their own tables, so treat this as an estimate only.")) + "</p>";
    function letter(p) { return p >= 93 ? "A" : p >= 90 ? "A-" : p >= 87 ? "B+" : p >= 83 ? "B" : p >= 80 ? "B-" : p >= 77 ? "C+" : p >= 73 ? "C" : p >= 70 ? "C-" : p >= 67 ? "D+" : p >= 60 ? "D" : "F"; }
    on(root, "#p", "input", function () {
      var p = val(root, "p"), el = $("#res", root);
      el.textContent = !isFinite(p) || p < 0 || p > 100 ? "—" : "4.0: " + nf(p / 100 * 4) + " · 5.0: " + nf(p / 100 * 5) + " · " + X("الحرف التقديري: ", "Estimated letter: ") + letter(p);
    });
  };

  /* ---------- الدرجة المطلوبة في النهائي ---------- */
  TOOLS["final-exam-needed"] = function (root) {
    root.innerHTML = '<div class="ex-calc">' + num("cur", X("درجتك الحالية في المادة %", "Your current grade %"), { min: 0, max: 100, step: "0.1" }) + num("w", X("وزن الاختبار النهائي %", "Final exam weight %"), { min: 1, max: 100, v: 40 }) + num("tgt", X("الدرجة التي تريدها في المادة %", "Grade you want overall %"), { min: 0, max: 100, step: "0.1" }) + "</div>" + out("res");
    function calc() {
      var cur = val(root, "cur"), w = val(root, "w") / 100, tgt = val(root, "tgt"), el = $("#res", root);
      if (![cur, w, tgt].every(isFinite) || w <= 0 || w > 1) { el.textContent = "—"; return; }
      var need = (tgt - cur * (1 - w)) / w;
      el.textContent = need > 100 ? X("الهدف غير ممكن: تحتاج ", "Not possible: you would need ") + nf(need, 1) + "%" : need <= 0 ? X("حقّقت هدفك حتى مع درجة صفر في النهائي (حسب هذه الأرقام).", "You reach your goal even with zero on the final (by these numbers).") : X("تحتاج ", "You need ") + nf(need, 1) + X("% في الاختبار النهائي.", "% on the final exam.");
    }
    on(root, "input", "input", calc);
  };

  /* ---------- المتوسط الموزون ---------- */
  TOOLS["weighted-average"] = function (root) {
    root.innerHTML = '<div id="rows" class="ai-rows"></div><div class="ai-actions"><button type="button" class="mep-btn ghost sm" id="add">+ ' + esc(X("أضف بندًا", "Add an item")) + "</button></div>" + out("res");
    var rows = $("#rows", root);
    function addRow(n) {
      var d = document.createElement("div"); d.className = "ai-row ai-row3";
      d.innerHTML = '<input class="nm" type="text" placeholder="' + esc(X("البند", "Item") + " " + n) + '"><input class="sc" type="number" inputmode="decimal" min="0" step="0.1" placeholder="' + esc(X("الدرجة", "Score")) + '"><input class="wt" type="number" inputmode="decimal" min="0" step="0.1" placeholder="' + esc(X("الوزن %", "Weight %")) + '"><button type="button" class="ai-x" aria-label="' + esc(X("حذف", "Remove")) + '">×</button>';
      rows.appendChild(d);
    }
    function calc() {
      var s = 0, w = 0;
      $$(".ai-row", rows).forEach(function (r) { var a = parseFloat($(".sc", r).value), b = parseFloat($(".wt", r).value); if (isFinite(a) && isFinite(b) && b > 0) { s += a * b; w += b; } });
      $("#res", root).textContent = w ? X("المتوسط الموزون: ", "Weighted average: ") + nf(s / w) + " · " + X("مجموع الأوزان: ", "Total weight: ") + nf(w) + (Math.abs(w - 100) > 0.01 ? X(" (ليس 100%)", " (not 100%)") : "") : "—";
    }
    for (var i = 1; i <= 4; i++) addRow(i);
    $("#add", root).addEventListener("click", function () { addRow($$(".ai-row", rows).length + 1); });
    rows.addEventListener("input", calc);
    rows.addEventListener("click", function (e) { if (e.target.classList.contains("ai-x")) { e.target.parentNode.remove(); calc(); } });
  };

  /* ---------- درجة IELTS الكلية ---------- */
  function ieltsRound(avg) { var f = Math.floor(avg), r = avg - f; return r < 0.25 ? f : r < 0.75 ? f + 0.5 : f + 1; }
  TOOLS["ielts-band"] = function (root) {
    var bands = []; for (var b = 0; b <= 9; b += 0.5) bands.push([b, b.toFixed(1)]);
    root.innerHTML = '<div class="ex-calc">' + sel("l", X("الاستماع", "Listening"), bands, 6.5) + sel("r", X("القراءة", "Reading"), bands, 6.5) + sel("w", X("الكتابة", "Writing"), bands, 6) + sel("s", X("التحدث", "Speaking"), bands, 6) + "</div>" + out("res") +
      '<p class="ex-sub">' + esc(X("القاعدة: متوسط المهارات الأربع يُقرَّب إلى أقرب نصف درجة، والربع والثلاثة أرباع يُقرَّبان للأعلى. التقدير للتعرف فقط؛ الدرجة الرسمية تظهر في شهادتك.", "Rule: the average of the four skills is rounded to the nearest half band, with .25 and .75 rounded up. This is for orientation; your official score is on your certificate.")) + "</p>";
    function calc() { var a = ["l", "r", "w", "s"].map(function (k) { return val(root, k); }), avg = (a[0] + a[1] + a[2] + a[3]) / 4; $("#res", root).textContent = X("الدرجة الكلية: ", "Overall band: ") + ieltsRound(avg).toFixed(1) + " (" + X("المتوسط ", "average ") + nf(avg, 3) + ")"; }
    on(root, "select", "change", calc); calc();
  };

  /* ---------- مقدِّر الرسوم ---------- */
  TOOLS["tuition-estimator"] = function (root) {
    root.innerHTML = '<div class="ex-calc">' + sel("mode", X("طريقة التسعير", "Pricing"), [["term", X("سعر الفصل", "Per term")], ["credit", X("سعر الساعة", "Per credit")]], "term") + num("price", X("السعر", "Price"), { min: 0 }) + num("cr", X("الساعات في الفصل (إن كان بالساعة)", "Credits per term (if per credit)"), { min: 0, v: 15 }) +
      num("terms", X("عدد الفصول", "Number of terms"), { min: 1, v: 8 }) + num("fee", X("رسوم إضافية لكل فصل", "Extra fees per term"), { min: 0, v: 0 }) + num("once", X("رسوم لمرة واحدة (تسجيل، تأمين…)", "One-off fees (registration, insurance…)"), { min: 0, v: 0 }) + num("sch", X("تغطية المنحة من الرسوم %", "Scholarship covers % of fees"), { min: 0, max: 100, v: 0 }) + "</div>" + out("res");
    function calc() {
      var price = val(root, "price"), mode = $("#mode", root).value, per = mode === "credit" ? price * pos(val(root, "cr")) : price;
      if (!isFinite(price)) { $("#res", root).textContent = "—"; return; }
      var terms = Math.max(1, pos(val(root, "terms"))), total = (per + pos(val(root, "fee"))) * terms + pos(val(root, "once")), cov = Math.min(100, pos(val(root, "sch")));
      $("#res", root).textContent = X("الإجمالي: ", "Total: ") + nf(total, 0) + " · " + X("بعد المنحة: ", "After scholarship: ") + nf(total * (100 - cov) / 100, 0) + " · " + X("للسنة (فصلان): ", "Per year (two terms): ") + nf(total * (100 - cov) / 100 / terms * 2, 0);
    }
    on(root, "input,select", "input", calc); on(root, "select", "change", calc);
  };

  /* ---------- تكاليف المعيشة ---------- */
  TOOLS["living-cost"] = function (root) {
    var f = [["h", X("السكن", "Housing")], ["u", X("كهرباء وماء وإنترنت", "Utilities and internet")], ["f", X("الطعام", "Food")], ["t", X("المواصلات", "Transport")], ["p", X("الجوال", "Phone")], ["m", X("الصحة والتأمين", "Health and insurance")], ["b", X("الكتب والمستلزمات", "Books and supplies")], ["e", X("ترفيه ومناسبات", "Leisure")], ["o", X("أخرى", "Other")]];
    root.innerHTML = '<div class="ex-calc">' + f.map(function (x) { return num(x[0], x[1] + " / " + X("شهر", "month"), { min: 0, v: 0 }); }).join("") + num("mo", X("عدد أشهر الدراسة في السنة", "Months per year"), { min: 1, max: 12, v: 10 }) + "</div>" + out("res");
    function calc() { var s = 0; f.forEach(function (x) { s += pos(val(root, x[0])); }); var mo = Math.min(12, Math.max(1, pos(val(root, "mo")) || 1)); $("#res", root).textContent = X("شهريًا: ", "Monthly: ") + nf(s, 0) + " · " + X("للسنة: ", "Per year: ") + nf(s * mo, 0); }
    on(root, "input", "input", calc); calc();
  };

  /* ---------- العائد من الدراسة ---------- */
  TOOLS["roi-calculator"] = function (root) {
    root.innerHTML = '<div class="ex-calc">' + num("cost", X("تكلفة الدراسة الكلية (رسوم + معيشة)", "Total study cost (fees + living)"), { min: 0 }) + num("sal", X("الراتب السنوي المتوقع بعد التخرج", "Expected yearly salary after graduating"), { min: 0 }) + num("exp", X("مصاريفك السنوية بعد التخرج", "Your yearly expenses after graduating"), { min: 0, v: 0 }) + "</div>" + out("res") +
      '<p class="ex-sub">' + esc(X("حساب مبسّط يتجاهل الضرائب والتضخم وفرص العمل. اكتب أرقامًا واقعية من مصادر موثوقة، ولا تعتبره وعدًا بدخل.", "A simplified calculation that ignores taxes, inflation and job availability. Use realistic figures from trusted sources; it is not a promise of income.")) + "</p>";
    function calc() { var c = val(root, "cost"), s = val(root, "sal"), e = pos(val(root, "exp")), net = s - e, el = $("#res", root); if (!isFinite(c) || !isFinite(s)) { el.textContent = "—"; return; } el.textContent = net <= 0 ? X("لا يوجد فائض سنوي بهذه الأرقام.", "No yearly surplus with these figures.") : X("تقريبًا خلال ", "Roughly ") + nf(c / net, 1) + X(" سنة تسترد تكلفة دراستك من الفائض السنوي.", " years to earn back your study cost from the yearly surplus."); }
    on(root, "input", "input", calc);
  };

  /* ---------- محوّل العملات (السعر يدخله الطالب) ---------- */
  TOOLS["currency-converter"] = function (root) {
    root.innerHTML = '<div class="ex-calc">' + num("amt", X("المبلغ", "Amount"), { min: 0 }) + num("rate", X("سعر الصرف (كم وحدة من العملة الثانية مقابل وحدة من الأولى)", "Rate (units of the second currency per one of the first)"), { min: 0, step: "any" }) + num("fee", X("عمولة التحويل %", "Transfer fee %"), { min: 0, max: 100, v: 0, step: "0.1" }) + "</div>" + out("res") +
      '<p class="ex-sub">' + esc(X("لا تجلب المنصة أسعارًا حيّة. اكتب سعر الصرف من بنكك أو مصدر موثوق وقت التحويل.", "The platform does not fetch live rates. Enter the rate from your bank or a trusted source at the time of transfer.")) + "</p>";
    function calc() { var a = val(root, "amt"), r = val(root, "rate"), f = pos(val(root, "fee")), el = $("#res", root); if (!isFinite(a) || !isFinite(r)) { el.textContent = "—"; return; } el.textContent = nf(a * r * (1 - f / 100), 2) + (f ? " (" + X("بعد العمولة", "after fee") + ")" : ""); }
    on(root, "input", "input", calc);
  };

  /* ---------- جاهزية ملف المنحة ---------- */
  var READY = [
    ["جواز سفر ساري المفعول (6 أشهر على الأقل بعد موعد السفر)", "A passport valid for at least 6 months after travel"],
    ["شهادة الثانوية أو الدرجة السابقة جاهزة", "High-school or previous degree certificate ready"],
    ["كشف الدرجات جاهز", "Transcript ready"],
    ["الشهادات مترجمة ومصدّقة حسب المطلوب", "Documents translated and attested as required"],
    ["إثبات اللغة (HSK / IELTS / غيره) أو خطة لتحصيله", "Language proof (HSK / IELTS / other) or a plan to get it"],
    ["خطاب الدافع مكتوب بصيغة أولى", "A first draft of the motivation letter"],
    ["طلبتُ خطابات التوصية من أساتذتي", "Recommendation letters requested from referees"],
    ["السيرة الذاتية محدّثة", "An up-to-date CV"],
    ["صور شخصية وفق مواصفات الجهة", "Photos to the required specification"],
    ["الفحص الطبي أو الشهادة الطبية إن طُلبت", "Medical exam or certificate if required"],
    ["قرأت شروط المنحة والتخصصات والمواعيد في الموقع الرسمي", "I read the scholarship's rules, subjects and deadlines on the official site"],
    ["أعرف موعد الإغلاق وخططت للتسليم قبله بأسبوع على الأقل", "I know the deadline and plan to submit at least a week early"]
  ];
  TOOLS["scholarship-readiness"] = function (root) {
    root.innerHTML = '<div class="ai-checks">' + READY.map(function (r, i) { return '<label class="ai-chk"><input type="checkbox" data-i="' + i + '"><span>' + esc(X(r[0], r[1])) + "</span></label>"; }).join("") + "</div>" + out("res") + '<div id="miss"></div>' +
      '<p class="ex-sub"><a href="../opportunities/file-prep.html">' + esc(X("افتح «ملف المنحة» لقائمة تفاعلية أكمل", "Open the scholarship file for a fuller interactive checklist")) + " ←</a></p>";
    function calc() {
      var all = $$("input[type=checkbox]", root), n = all.filter(function (c) { return c.checked; }).length, p = Math.round(n / all.length * 100);
      $("#res", root).textContent = X("الجاهزية: ", "Readiness: ") + p + "% (" + n + "/" + all.length + ")";
      var miss = all.filter(function (c) { return !c.checked; }).map(function (c) { return "<li>" + esc(X(READY[+c.getAttribute("data-i")][0], READY[+c.getAttribute("data-i")][1])) + "</li>"; });
      $("#miss", root).innerHTML = miss.length ? '<p class="ex-sub"><b>' + esc(X("ما ينقصك:", "Still missing:")) + "</b></p><ul>" + miss.join("") + "</ul>" : '<p class="ex-sub">' + esc(X("ملفك مكتمل حسب هذه القائمة. راجع شروط الجهة مرة أخيرة قبل التسليم.", "Your file looks complete by this list. Check the provider's rules one last time before submitting.")) + "</p>";
    }
    on(root, "input", "change", calc); calc();
  };

  /* ---------- الجدول الزمني للتقديم ---------- */
  var MILES = [
    [90, "اختر المنحة والبرنامج وتأكد من الشروط في الموقع الرسمي", "Choose the scholarship and programme and confirm the rules on the official site"],
    [75, "احجز اختبار اللغة أو ابدأ التحضير له", "Book the language test or start preparing"],
    [60, "اطلب خطابات التوصية وابدأ مسودة خطاب الدافع", "Request recommendation letters and start the motivation letter draft"],
    [45, "ابدأ الترجمة والتصديق وحجز الفحص الطبي إن لزم", "Start translation, attestation and any medical exam"],
    [30, "أكمل المسودة الأولى لكل الوثائق", "Finish a first draft of every document"],
    [14, "راجع الوثائق مع شخص آخر وصحّح الأخطاء", "Have someone review the documents and fix mistakes"],
    [7, "سلّم الطلب مبكرًا لتتفادى أعطال الأيام الأخيرة", "Submit early to avoid last-day problems"],
    [0, "موعد الإغلاق", "Deadline"]
  ];
  TOOLS["timeline-planner"] = function (root) {
    root.innerHTML = '<div class="ex-calc">' + '<label>' + esc(X("موعد إغلاق التقديم", "Application deadline")) + '<input id="dl" type="date"></label>' + "</div>" + '<div id="res" class="ai-timeline"></div>' +
      '<p class="ex-sub">' + esc(X("جدول عام مقترح. بعض الجهات تحتاج وقتًا أطول (الترجمة والتصديق والتأشيرة)، فابدأ مبكرًا.", "A general suggested schedule. Some steps take longer (translation, attestation, visas), so start early.")) + "</p>";
    function calc() {
      var d = parseDate($("#dl", root).value), el = $("#res", root);
      if (!d) { el.innerHTML = ""; return; }
      var t = today();
      el.innerHTML = "<ol>" + MILES.map(function (m) { var dd = new Date(d.getTime() - m[0] * 86400000), past = dd < t; return "<li" + (past ? ' class="past"' : "") + "><b>" + esc(fmtDate(dd)) + "</b> — " + esc(X(m[1], m[2])) + (past ? " <em>(" + esc(X("مضى", "passed")) + ")</em>" : "") + "</li>"; }).join("") + "</ol>" +
        (daysBetween(t, d) < 90 ? '<p class="mep-note">' + esc(X("المتبقي أقل من 90 يومًا، فاضغط الجدول: ابدأ بما فات الآن وخذ أصعب البنود أولًا.", "Fewer than 90 days remain, so compress the schedule: start the overdue steps now and take the hardest first.")) + "</p>" : "");
    }
    on(root, "#dl", "input", calc);
  };

  /* ---------- متتبّع المواعيد ---------- */
  TOOLS["deadline-tracker"] = function (root) {
    var KEY = "mep-ai-deadlines";
    root.innerHTML = '<div class="ex-calc"><label>' + esc(X("اسم الموعد", "Name")) + '<input id="nm" type="text" maxlength="80"></label><label>' + esc(X("التاريخ", "Date")) + '<input id="dt" type="date"></label></div>' +
      '<div class="ai-actions"><button type="button" class="mep-btn sm" id="add">' + esc(X("أضف", "Add")) + '</button></div><ul id="list" class="ai-list"></ul>' +
      '<p class="ex-sub">' + esc(X("تُحفظ المواعيد على هذا الجهاز فقط ولا تُرسل إلى أي مكان. للتذكير على جوالك استخدم الرزنامة الأكاديمية.", "Deadlines are saved on this device only and sent nowhere. For phone reminders use the academic calendar.")) + ' <a href="../opportunities/calendar.html">' + esc(X("الرزنامة الأكاديمية", "Academic calendar")) + " ←</a></p>";
    function get() { var v = LS.get(KEY, []); return Array.isArray(v) ? v : []; }
    function draw() {
      var t = today(), list = get().filter(function (x) { return x && x.n && parseDate(x.d); }).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
      $("#list", root).innerHTML = list.length ? list.map(function (x, i) {
        var n = daysBetween(t, parseDate(x.d)), tag = n < 0 ? X("مضى", "passed") : n === 0 ? X("اليوم", "today") : n + " " + X("يومًا", "days");
        return '<li class="' + (n < 0 ? "past" : n <= 14 ? "soon" : "") + '"><span><b>' + esc(x.n) + "</b> · " + esc(fmtDate(parseDate(x.d))) + "</span><em>" + esc(tag) + '</em><button type="button" class="ai-x" data-k="' + esc(x.n + "|" + x.d) + '" aria-label="' + esc(X("حذف", "Remove")) + '">×</button></li>';
      }).join("") : '<li class="ai-empty">' + esc(X("لم تضف مواعيد بعد.", "No deadlines yet.")) + "</li>";
    }
    $("#add", root).addEventListener("click", function () {
      var n = $("#nm", root).value.trim(), d = $("#dt", root).value;
      if (!n || !parseDate(d)) return;
      var l = get(); l.push({ n: n.slice(0, 80), d: d }); LS.set(KEY, l.slice(-60)); $("#nm", root).value = ""; draw();
    });
    $("#list", root).addEventListener("click", function (e) { var k = e.target.getAttribute && e.target.getAttribute("data-k"); if (!k) return; LS.set(KEY, get().filter(function (x) { return x.n + "|" + x.d !== k; })); draw(); });
    draw();
  };

  /* ---------- مخطِّط المذاكرة ---------- */
  TOOLS["study-planner"] = function (root) {
    root.innerHTML = '<div class="ex-calc">' + num("hrs", X("ساعات المذاكرة المتاحة أسبوعيًا", "Study hours available per week"), { min: 1, v: 20 }) + "</div>" +
      '<div id="rows" class="ai-rows"></div><div class="ai-actions"><button type="button" class="mep-btn ghost sm" id="add">+ ' + esc(X("أضف مادة", "Add a subject")) + '</button></div><div id="res" class="ai-table"></div>' +
      '<p class="ex-sub">' + esc(X("التوزيع تقريبي: يزيد الوقت للمواد الأصعب وللاختبارات الأقرب. عدّله بحسب ظروفك.", "The split is approximate: more time for harder subjects and closer exams. Adjust it to your situation.")) + "</p>";
    var rows = $("#rows", root);
    function addRow(n) {
      var d = document.createElement("div"); d.className = "ai-row ai-row3";
      d.innerHTML = '<input class="nm" type="text" placeholder="' + esc(X("المادة", "Subject") + " " + n) + '"><select class="df" aria-label="' + esc(X("الصعوبة", "Difficulty")) + '"><option value="1">' + esc(X("سهلة", "Easy")) + '</option><option value="2" selected>' + esc(X("متوسطة", "Medium")) + '</option><option value="3">' + esc(X("صعبة", "Hard")) + '</option></select><input class="ex" type="date" aria-label="' + esc(X("موعد الاختبار", "Exam date")) + '"><button type="button" class="ai-x" aria-label="' + esc(X("حذف", "Remove")) + '">×</button>';
      rows.appendChild(d);
    }
    function calc() {
      var hrs = Math.max(1, pos(val(root, "hrs"))), t = today(), items = [];
      $$(".ai-row", rows).forEach(function (r) {
        var nm = $(".nm", r).value.trim(); if (!nm) return;
        var df = +$(".df", r).value, d = parseDate($(".ex", r).value), left = d ? daysBetween(t, d) : null, urg = left == null ? 1 : left <= 14 ? 2 : left <= 30 ? 1.5 : 1;
        items.push({ nm: nm, w: df * urg, left: left });
      });
      var tw = items.reduce(function (s, i) { return s + i.w; }, 0), el = $("#res", root);
      el.innerHTML = items.length ? "<table><thead><tr><th>" + esc(X("المادة", "Subject")) + "</th><th>" + esc(X("ساعات أسبوعيًا", "Hours per week")) + "</th><th>" + esc(X("الأيام للاختبار", "Days to exam")) + "</th></tr></thead><tbody>" + items.map(function (i) { return "<tr><td>" + esc(i.nm) + "</td><td>" + nf(hrs * i.w / tw, 1) + "</td><td>" + (i.left == null ? "—" : i.left < 0 ? esc(X("مضى", "passed")) : i.left) + "</td></tr>"; }).join("") + "</tbody></table>" : "";
    }
    for (var i = 1; i <= 3; i++) addRow(i);
    $("#add", root).addEventListener("click", function () { addRow($$(".ai-row", rows).length + 1); });
    rows.addEventListener("input", calc); rows.addEventListener("change", calc);
    rows.addEventListener("click", function (e) { if (e.target.classList.contains("ai-x")) { e.target.parentNode.remove(); calc(); } });
    on(root, "#hrs", "input", calc);
  };

  /* ---------- عدّاد الكلمات ---------- */
  TOOLS["word-counter"] = function (root) {
    root.innerHTML = '<div class="ex-calc">' + num("lim", X("حدّ الكلمات المطلوب (اختياري)", "Word limit (optional)"), { min: 0, ph: "500" }) + '</div><label class="ai-ta">' + esc(X("النص", "Text")) + '<textarea id="tx" rows="9"></textarea></label>' + out("res") + '<p class="ex-sub" id="lm"></p>';
    function calc() {
      var s = $("#tx", root).value, words = (s.match(/\S+/g) || []).length, chars = s.length, nospace = s.replace(/\s/g, "").length, sent = (s.match(/[^.!?؟۔。！？]+[.!?؟۔。！？]*/g) || []).filter(function (x) { return x.trim(); }).length, lim = val(root, "lim");
      $("#res", root).textContent = X("الكلمات: ", "Words: ") + nf(words, 0) + " · " + X("الحروف: ", "Characters: ") + nf(chars, 0) + " (" + nf(nospace, 0) + " " + X("بدون مسافات", "without spaces") + ") · " + X("الجمل: ", "Sentences: ") + nf(sent, 0) + " · " + X("القراءة: ", "Reading: ") + nf(Math.ceil(words / 200), 0) + X(" د", " min");
      $("#lm", root).textContent = lim > 0 ? (words > lim ? X("تجاوزت الحدّ بـ ", "Over the limit by ") + nf(words - lim, 0) + X(" كلمة.", " words.") : X("متبقٍ ", "Remaining: ") + nf(lim - words, 0) + X(" كلمة ضمن الحدّ.", " words within the limit.")) : "";
    }
    on(root, "#tx,#lim", "input", calc); calc();
  };

  /* ============================================================
     قوالب الأوامر
     ============================================================ */
  var OUTLANG = [["Arabic", "العربية", "Arabic"], ["English", "الإنجليزية", "English"], ["Chinese (Simplified)", "الصينية", "Chinese"], ["Turkish", "التركية", "Turkish"], ["Russian", "الروسية", "Russian"], ["French", "الفرنسية", "French"], ["Spanish", "الإسبانية", "Spanish"], ["German", "الألمانية", "German"], ["Korean", "الكورية", "Korean"], ["Japanese", "اليابانية", "Japanese"]];
  function promptTool(it, root) {
    var m = it.meta || {}, fields = m.fields || [], tpl = m.tpl || "";
    var form = fields.map(function (f) {
      var id = "pf_" + f.n, label = lang === "en" ? f.en : f.ar;
      if (Array.isArray(f.k)) return '<label>' + esc(label) + '<select id="' + id + '">' + f.k.map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("") + "</select></label>";
      if (f.k === "a") return '<label class="ai-wide">' + esc(label) + '<textarea id="' + id + '" rows="4"></textarea></label>';
      return '<label>' + esc(label) + '<input id="' + id + '" type="text" maxlength="400"></label>';
    }).join("");
    root.innerHTML = '<div class="ex-calc ai-form">' + form +
      '<label>' + esc(X("لغة إجابة المساعد", "Assistant's answer language")) + '<select id="pf__lang">' + OUTLANG.map(function (l, i) { return '<option value="' + l[0] + '"' + ((lang === "en" ? i === 1 : i === 0) ? " selected" : "") + ">" + esc(lang === "en" ? l[2] : l[1]) + "</option>"; }).join("") + "</select></label></div>" +
      '<h3 class="ai-h">' + esc(X("الأمر الجاهز", "Your prompt")) + '</h3><textarea id="pf_out" class="ai-prompt" rows="9" aria-label="' + esc(X("الأمر الجاهز", "Your prompt")) + '"></textarea>' +
      '<div class="ai-actions"><button type="button" class="mep-btn" id="pf_copy">' + esc(X("نسخ الأمر", "Copy prompt")) + '</button>' +
      '<button type="button" class="mep-btn ghost" data-open="https://chatgpt.com/?q=">' + esc(X("افتح في ChatGPT", "Open in ChatGPT")) + ' ↗</button>' +
      '<button type="button" class="mep-btn ghost" data-open="https://claude.ai/new?q=">' + esc(X("افتح في Claude", "Open in Claude")) + ' ↗</button>' +
      '<button type="button" class="mep-btn ghost" data-open="https://gemini.google.com/app">' + esc(X("Gemini (انسخ ثم الصق)", "Gemini (copy, then paste)")) + ' ↗</button></div>' +
      '<p class="ex-msg" id="pf_msg" role="status"></p>' +
      '<p class="mep-note">' + esc(X("زر «افتح» يرسل النص الظاهر أمامك إلى الخدمة التي تختارها عبر رابط في متصفحك. لا تُدخل بيانات حساسة (جواز، رقم هوية، كلمات مرور). تحقّق من إجابة المساعد، واكتب طلباتك بنفسك والتزم بسياسة جامعتك أو الجهة المانحة.", "The “Open” buttons send the text you see to the service you pick, through a link in your browser. Do not enter sensitive data (passport, ID numbers, passwords). Check the assistant's answer, write your applications yourself and follow your university's or funder's policy.")) + "</p>";
    var ta = $("#pf_out", root);
    function build() {
      var s = tpl.replace(/\{(\w+)\}/g, function (all, k) { var e = $("#pf_" + k, root); var v = e ? String(e.value).trim() : ""; return v || "[not provided]"; });
      ta.value = s + "\n\nAnswer in " + $("#pf__lang", root).value + ".";
    }
    function say(t) { var e = $("#pf_msg", root); e.textContent = t; clearTimeout(say.t); say.t = setTimeout(function () { e.textContent = ""; }, 3500); }
    function copy() {
      ta.focus(); ta.select();
      var done = function () { say("✓ " + X("نُسخ الأمر.", "Prompt copied.")); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, function () { try { document.execCommand("copy"); done(); } catch (e) {} });
      else { try { document.execCommand("copy"); done(); } catch (e) {} }
    }
    on(root, ".ai-form", "input", build); on(root, ".ai-form", "change", build);
    $("#pf_copy", root).addEventListener("click", copy);
    on(root, "[data-open]", "click", function (e) {
      var base = e.currentTarget.getAttribute("data-open"), txt = ta.value, url = base;
      if (base.indexOf("?q=") > -1 && txt.length < 3200) url = base + encodeURIComponent(txt); else copy();
      window.open(url, "_blank", "noopener,noreferrer");
    });
    build();
  }

  window.MEEP_AI = {
    /* يرسم واجهة العنصر داخل root ويعيد true إن كان للعنصر واجهة تفاعلية */
    mount: function (it, root) {
      var t = it.meta && it.meta.type;
      if (t === "tool" && TOOLS[it.slug]) { TOOLS[it.slug](root); return true; }
      if (t === "prompt") { promptTool(it, root); return true; }
      return false;
    }
  };
})();
