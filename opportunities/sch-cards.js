/* بطاقة المنحة الموحّدة (الرئيسية بثلاث لغات، صفحة المنح، استكشف). تعمل في المتصفح (window.MEPSCH) وفي أدوات البناء (require).
   F: حقائق مختصرة مأخوذة من نص المنحة نفسه في الدليل (الملخص والمواعيد)، ولا يُكتب شيء لم يرد فيه.
   org: الجهة المانحة، fund: full | mixed | part | fees | تُترك فارغة إن لم تكن مؤكدة، from/to: دورة تقديم مؤكدة التاريخ، dl: صياغة الموعد عند غياب تاريخ مؤكد. */
(function (g) {
  "use strict";
  var F = {
    csc: { org: ["مجلس المنح الصيني", "China Scholarship Council", "国家留学基金委"], fund: "full", open: "2027-02-15", dl: ["حسب الجامعة", "Varies by university", "各校不同"] },
    "csc-bilateral": { org: ["مجلس المنح الصيني", "China Scholarship Council", "国家留学基金委"], dl: ["يناير – أبريل غالبًا", "Usually Jan – Apr", "通常1月至4月"] },
    "csc-university": { org: ["الجامعات الصينية", "Chinese universities", "中国高校"], dl: ["حسب الجامعة", "Varies by university", "各校不同"] },
    "beijing-gov": { org: ["حكومة بلدية بكين", "Beijing Municipality", "北京市政府"], fund: "mixed" },
    pkus: { org: ["جامعة بكين", "Peking University", "北京大学"], fund: "mixed" },
    "shanghai-gov": { org: ["بلدية شنغهاي", "Shanghai Municipality", "上海市政府"] },
    "zhejiang-gov": { org: ["حكومة مقاطعة تشجيانغ", "Zhejiang Province", "浙江省政府"] },
    "jiangsu-jasmine": { org: ["حكومة مقاطعة جيانغسو", "Jiangsu Province", "江苏省政府"] },
    "guangdong-gov": { org: ["حكومة قوانغدونغ", "Guangdong Province", "广东省政府"], fund: "part" },
    "tsinghua-tuition": { org: ["جامعة تسينغهوا", "Tsinghua University", "清华大学"], fund: "fees" },
    "xjtu-freshman": { org: ["جامعة شيآن جياوتونغ", "Xi'an Jiaotong University", "西安交通大学"], fund: "fees" },
    turkiye: { org: ["رئاسة أتراك المهجر (YTB)", "YTB, Türkiye", "土耳其YTB"], fund: "full", dl: ["دورة 2027 لم تُعلن", "2027 not announced yet", "2027年尚未公布"] },
    "koc-merit": { org: ["جامعة كوتش", "Koç University", "科奇大学"], fund: "fees" },
    "bilkent-merit": { org: ["جامعة بيلكنت", "Bilkent University", "比尔肯特大学"], fund: "fees" },
    hungary: { org: ["حكومة المجر", "Government of Hungary", "匈牙利政府"], fund: "stip", to: "2027-02-01" },
    mis: { org: ["وزارة التعليم العالي الماليزية", "Ministry of Higher Education, Malaysia", "马来西亚高等教育部"], fund: "stip", to: "2026-04-03" },
    mtcp: { org: ["وزارة الخارجية الماليزية", "Ministry of Foreign Affairs, Malaysia", "马来西亚外交部"], to: "2026-06-12" }
  };
  var T = {
    full: ["ممولة بالكامل", "Fully funded", "全额资助"], mixed: ["كاملة أو جزئية", "Full or partial", "全额或部分"], part: ["تمويل جزئي", "Partly funded", "部分资助"], fees: ["إعفاء من الرسوم", "Tuition waiver", "学费减免"], stip: ["رسوم ومخصص شهري", "Tuition + stipend", "学费+生活费"], none: ["التمويل في التفاصيل", "Funding: see details", "资助见详情"],
    open: ["مفتوحة", "Open", "开放中"], soon: ["تنتهي قريبًا", "Closing soon", "即将截止"], closed: ["انتهت الدورة", "Cycle closed", "本轮已截止"],
    dl: ["الموعد في التفاصيل", "Deadline: see details", "截止见详情"], until: ["حتى ", "Until ", "截至"], details: ["التفاصيل", "Details", "详情"], save: ["أضف إلى المفضلة", "Save", "收藏"],
    lv: { "بكالوريوس": ["بكالوريوس", "Bachelor", "本科"], "ماجستير": ["ماجستير", "Master", "硕士"], "دكتوراه": ["دكتوراه", "PhD", "博士"] }, all: ["كل المراحل", "All levels", "本硕博"]
  };
  var MON = [["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"], ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]];
  /* أيقونات Lucide */
  var IC = { heart: '<path d="M19 14c1.490-1.460 3-3.210 3-5.500A5.500 5.500 0 0 0 16.500 3c-1.760 0-3 .5-4.500 2-1.500-1.500-2.740-2-4.500-2A5.500 5.500 0 0 0 2 8.500c0 2.300 1.500 4.050 3 5.500l7 7Z"/>', wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>', grad: '<path d="M21.420 10.922a1 1 0 0 0-.019-1.838L12.830 5.180a2 2 0 0 0-1.660 0L2.600 9.080a1 1 0 0 0 0 1.832l8.570 3.908a2 2 0 0 0 1.660 0z"/><path d="M22 10v6"/><path d="M6 12.500V16a6 3 0 0 0 12 0v-3.500"/>', cal: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>', l: '<path d="m15 18-6-6 6-6"/>', r: '<path d="m9 18 6-6-6-6"/>' };
  function ic(n) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + "</svg>"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function day(iso, li) { var p = iso.split("-"), m = +p[1] - 1, d = +p[2]; return li === 2 ? p[0] + "年" + (m + 1) + "月" + d + "日" : d + " " + MON[li][m] + " " + p[0]; }
  /* الحالة تُحسب من تاريخ مؤكد فقط */
  function status(f, now) {
    var t = now || new Date().toISOString().slice(0, 10), end = f.to || f.open; if (!end) return null;
    if (t > end) return f.to ? "closed" : null;
    if (f.to && (new Date(f.to) - new Date(t)) / 864e5 <= 30) return "soon";
    return "open";
  }
  var LAND = { CN: 1, TR: 1, HU: 1, MY: 1, RU: 1, DE: 1 };
  /* صور مختلفة للمنح داخل الدولة الواحدة حتى لا تتكرر الصورة نفسها */
  var PIC = { "beijing-gov": "y-beijing", pkus: "u-pku", "shanghai-gov": "y-shanghai", "zhejiang-gov": "y-hangzhou", "csc-bilateral": "t-china", "csc-university": "t-campus", "koc-merit": "y-istanbul", "bilkent-merit": "c-tr", mtcp: "c-my", "tsinghua-tuition": "t-library", "xjtu-freshman": "t-study", "jiangsu-jasmine": "c-cn", "guangdong-gov": "t-grad" };
  function card(r, o) {
    o = o || {}; var li = o.li || 0, base = o.base || "", f = F[r.slug] || {}, P = function (a) { return a[li] || a[1] || a[0]; };
    var title = li ? (li === 2 && r.title.zh) || r.title.en || r.title.ar : r.title.ar || r.title.en, cn = (r.cn && r.cn[li ? 1 : 0]) || r.country;
    if (li === 2) cn = { CN: "中国", TR: "土耳其", HU: "匈牙利", MY: "马来西亚" }[r.country] || cn;
    var c = String(r.country || "").toLowerCase(), pic = o.img || (PIC[r.slug] ? "assets/ph/sm/" + PIC[r.slug] + ".webp" : LAND[r.country] && c !== "ru" && c !== "de" ? "assets/ph/sm/s-" + c + ".webp" : "assets/ph/sm/c-" + c + ".webp");
    var st = status(f, o.now), lv = (r.tags || []).filter(function (x) { return T.lv[x]; }), href = o.href || base + "explore/#/scholarships/" + encodeURIComponent(r.slug);
    var dl = f.to ? P(T.until) + day(f.to, li) : f.dl ? P(f.dl) : P(T.dl);
    return '<article class="ds-sc" data-c="' + esc(r.country) + '" data-lv="' + esc(lv.join(" ")) + '" data-slug="' + esc(r.slug) + '">' +
      '<div class="ds-sc-ph"><img class="ph" src="' + base + pic + '" alt="" width="400" height="250"' + (o.eager ? "" : ' loading="lazy"') + ' decoding="async">' +
      (st ? '<span class="ds-badge ' + { open: "ok", soon: "warn", closed: "bad" }[st] + '"' + (f.to || f.open ? ' data-to="' + (f.to || "") + '" data-open="' + (f.open || "") + '"' : "") + ">" + esc(P(T[st])) + "</span>" : "") + "</div>" +
      '<button type="button" class="ds-fav" data-fav="scholarship:' + esc(r.slug) + '" aria-pressed="false" aria-label="' + esc(P(T.save) + ": " + title) + '">' + ic("heart") + "</button>" +
      '<div class="ds-sc-b"><div class="ds-sc-c"><img src="' + base + "assets/flags/r/" + c + '.webp" alt="" width="18" height="13" loading="lazy"><span>' + esc(cn) + "</span></div>" +
      '<h3><a href="' + esc(href) + '">' + esc(title) + "</a></h3>" + (f.org ? '<div class="ds-sc-o">' + esc(P(f.org)) + "</div>" : "") +
      "<ul><li>" + ic("wallet") + "<span>" + esc(P(T[f.fund || "none"])) + "</span></li><li>" + ic("grad") + "<span>" + esc(lv.length === 3 ? P(T.all) : lv.map(function (x) { return P(T.lv[x]); }).join(li === 2 ? "、" : li ? ", " : "، ")) + "</span></li><li>" + ic("cal") + "<span>" + esc(dl) + "</span></li></ul>" +
      '<span class="ds-sc-go" aria-hidden="true">' + esc(P(T.details)) + ic(li ? "r" : "l") + "</span></div></article>";
  }
  /* ---------- المفضلة (نفس مفاتيح استكشف) + تحديث الحالة حسب تاريخ اليوم ---------- */
  function key() { var u = null; try { u = JSON.parse(localStorage.getItem("meep:session") || "null"); } catch (e) {} return "mep-ex-favs" + (u && u.sub ? ":" + u.sub : ""); }
  function favs() { try { var f = JSON.parse(localStorage.getItem(key()) || "{}"); return f && typeof f === "object" ? f : {}; } catch (e) { return {}; } }
  /* محفوظات قديمة من صفحات المراحل (mep-favs: sch:<slug>) تنتقل مرة واحدة إلى المخزن الموحّد */
  function migrate() {
    try {
      var k = key().replace("mep-ex-favs", "mep-favs"), old = JSON.parse(localStorage.getItem(k) || "[]"); if (!Array.isArray(old)) return;
      var mine = old.filter(function (x) { return /^sch:/.test(x); }); if (!mine.length) return;
      var f = favs(); mine.forEach(function (x) { f["scholarship:" + x.slice(4)] = 1; });
      localStorage.setItem(key(), JSON.stringify(f)); localStorage.setItem(k, JSON.stringify(old.filter(function (x) { return !/^sch:/.test(x); })));
    } catch (e) {}
  }
  function bind(root) {
    migrate();
    root = root || document; var l = document.documentElement.lang || "ar", li = /^zh/.test(l) ? 2 : /^en/.test(l) ? 1 : 0, bs = [].slice.call(root.querySelectorAll(".ds-fav"));
    function paint() { var f = favs(); bs.forEach(function (b) { b.setAttribute("aria-pressed", f[b.getAttribute("data-fav")] ? "true" : "false"); }); }
    bs.forEach(function (b) { if (b.getAttribute("data-b")) return; b.setAttribute("data-b", "1"); b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); var f = favs(), k = b.getAttribute("data-fav"); if (f[k]) delete f[k]; else f[k] = 1; try { localStorage.setItem(key(), JSON.stringify(f)); } catch (er) {} paint(); }); });
    [].forEach.call(root.querySelectorAll(".ds-sc-ph .ds-badge[data-to]"), function (b) { var st = status({ to: b.getAttribute("data-to") || null, open: b.getAttribute("data-open") || null }); if (!st) { b.remove(); return; } b.className = "ds-badge " + { open: "ok", soon: "warn", closed: "bad" }[st]; b.textContent = T[st][li]; });
    paint();
  }
  var A = { card: card, bind: bind, facts: F, status: status, T: T };
  if (typeof module !== "undefined" && module.exports) module.exports = A; else g.MEPSCH = A;
})(typeof window !== "undefined" ? window : this);
