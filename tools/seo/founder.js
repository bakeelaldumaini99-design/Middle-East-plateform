'use strict';
/* /founder/ (Arabic), /founder/en/, /founder/zh/ — the founder's page.
   Names come from csca/js/founder.js, numbers from csca/data/manifest.json (computed from the content).
   Biography, message, photo and signature are shown only after the founder enters and approves them in the
   Founder Control Center (csca_settings in the database); until then those parts do not appear at all. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const F = require('../../csca/js/founder.js');
const SHELL = require('./shell');
const { ORG } = require('./content');
const SITE = 'https://middleeast.stream';
const T = (ar, en, zh) => ({ ar, en, zh });
const LANGS = ['ar', 'en', 'zh'], HREF = { ar: 'ar', en: 'en', zh: 'zh-Hans' }, LN = { ar: 'العربية', en: 'English', zh: '中文' };
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (n, lg) => { const s = Number(n).toLocaleString('en-US'); return lg === 'ar' ? s.replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/,/g, '٬') : s; };
const S = {
  title: T('مؤسس منصة الشرق الأوسط', 'Founder of the Middle East Platform', '中东教育平台创始人'),
  desc: T('الصفحة الرسمية لمؤسس أكاديمية الشرق الأوسط لاختبار CSCA: ' + F.ar + '، ورؤية الأكاديمية وأهدافها ومبادراتها التعليمية.', 'Official page of the founder of the Middle East CSCA Academy, ' + F.en + ': the academy’s vision, goals and educational initiatives.', '中东 CSCA 学院创始人 ' + F.en + ' 官方页面：学院的愿景、目标与教育项目。'),
  home: T('الرئيسية', 'Home', '首页'), acad: T('ادخل الأكاديمية', 'Open the academy', '进入学院'), prof: T('السيرة المنشورة', 'Published profile', '已发布的个人简介'),
  bio: T('نبذة', 'Biography', '简介'), msg: T('رسالة المؤسس إلى الطلاب', 'The founder’s message to students', '创始人寄语'),
  vis: T('رؤية الأكاديمية', 'The academy’s vision', '学院愿景'),
  visP: T('أن يدخل الطالب اختبار CSCA وهو يفهم الفكرة لا يحفظ السؤال: يعرف القانون المناسب، ويميّز متى يُستخدم، ويحلّ المسألة مهما تغيّرت أرقامها أو لغتها أو صياغتها.', 'A student should walk into the CSCA understanding the concept, not remembering the question: knowing which law applies and when, and solving the problem however its numbers, language or wording change.', '让学生带着对考点的理解走进 CSCA 考场，而不是靠背题：知道该用哪条规律、何时使用，无论数字、语言或表述如何变化都能解出来。'),
  goal: T('أهداف الأكاديمية', 'The academy’s goals', '学院目标'),
  goals: [
    T('شرح كل فكرة في المنهج بالعربية والإنجليزية والصينية.', 'Explain every syllabus concept in Arabic, English and Chinese.', '用阿拉伯语、英语和中文讲解大纲中的每个考点。'),
    T('إتاحة أسئلة محلولة مع ذكر مصدر كل سؤال، والتمييز بين أسئلة الاختبارات والأسئلة التدريبية.', 'Offer solved questions with their sources, keeping exam questions and practice questions clearly apart.', '提供注明来源的解析题目，并清楚区分真题与练习题。'),
    T('تدريب يتكيّف مع مستوى الطالب ويعيد إليه أخطاءه حتى يتقنها.', 'Practice that adapts to the student and brings mistakes back until they are mastered.', '根据学生水平自适应练习，反复复习错题直到掌握。'),
    T('منصة خفيفة تعمل على الهاتف وداخل الصين ودون اتصال بالإنترنت.', 'A light platform that works on phones, inside China and offline.', '轻量平台，适用于手机、中国境内及离线使用。')],
  init: T('المبادرات التعليمية', 'Educational initiatives', '教育项目'),
  stat: T('أرقام الأكاديمية', 'The academy in numbers', '学院数据'), statN: T('محسوبة آليًا من محتوى الأكاديمية وقت النشر.', 'Counted automatically from the academy’s content at publication.', '发布时由学院内容自动统计。'),
  stats: [['total', T('سؤالًا محلولًا', 'solved questions', '道解析题目')], ['exam', T('من اختبارات وكتب', 'from exams and textbooks', '道来自考试与教材')], ['lessons', T('درسًا', 'lessons', '节课程')], ['sims', T('تجربة تفاعلية', 'interactive experiments', '个互动实验')], ['words', T('مصطلحًا بثلاث لغات', 'trilingual terms', '个三语术语')]],
  proj: T('مشاريع المنصة', 'Platform projects', '平台项目'), links: T('روابط المنصة الرسمية', 'Official platform links', '平台官方链接')
};
const INIT = [
  ['weekly', T('مسائل أصلية متدرجة الصعوبة تتجدد كل أسبوع.', 'Original graded problems, new every week.', '每周更新的原创分级题目。'), '#/bakeel-week'],
  ['series', T('الدروس والملخصات والمراجعات العلمية.', 'Lessons, summaries and subject reviews.', '课程、总结与学科复习。'), '#/learn'],
  ['lab', T('تجارب ومحاكاة وأدوات في الفيزياء والكيمياء والرياضيات.', 'Experiments, simulations and tools for physics, chemistry and maths.', '物理、化学、数学实验、模拟与工具。'), '#/science-lab'],
  ['guide', T('أهم القوانين والأفكار التي يجب مراجعتها.', 'The key laws and ideas to review.', '需要复习的重点公式与考点。'), '#/guide'],
  ['excel', T('اختبارات متقدمة للطلاب المتميزين.', 'Advanced tests for high-achieving students.', '面向优秀学生的进阶测试。'), '#/excellence'],
  ['award', T('وسام وشهادة رقمية لمن يحقق شروط الإتقان.', 'A badge and digital certificate for meeting the mastery conditions.', '达到掌握标准即可获得徽章与电子证书。'), '#/award']
];
const PROJ = [
  ['/csca/', T('أكاديمية الشرق الأوسط لاختبار CSCA', 'Middle East CSCA Academy', '中东 CSCA 学院')],
  ['/opportunities/', T('المنح والفرص الدراسية', 'Scholarships and study opportunities', '奖学金与留学机会')],
  ['/explore/', T('مستكشف الجامعات', 'Universities explorer', '大学查询')],
  ['/exchange-exam/', T('امتحان التبادل الثقافي', 'Cultural exchange exam', '文化交流考试')]
];
const url = lg => F.page[lg];
function page(lg, n) {
  const L = o => o[lg] || o.en, name = F.name(lg), title = name + ' — ' + L(S.title);
  const person = { '@type': 'Person', '@id': SITE + '/#founder', name: F.en, alternateName: F.ar, url: SITE + '/founder/', jobTitle: F.title.en, worksFor: { '@id': SITE + '/#org' } };
  const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': 'ProfilePage', '@id': SITE + url(lg), url: SITE + url(lg), name: title, inLanguage: HREF[lg], mainEntity: { '@id': SITE + '/#founder' }, isPartOf: { '@id': SITE + '/#site' } }, person,
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: L(S.home), item: SITE + (lg === 'ar' ? '/' : '/' + lg + '/') }, { '@type': 'ListItem', position: 2, name: L(S.title), item: SITE + url(lg) }] }] };
  return `<!doctype html>
<html lang="${HREF[lg]}" dir="${lg === 'ar' ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(L(S.desc))}">
<meta name="author" content="${F.en} — ${F.ar}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${SITE + url(lg)}">
${LANGS.map(l => `<link rel="alternate" hreflang="${HREF[l]}" href="${SITE + url(l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}/founder/">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(L(S.desc))}">
<meta property="og:url" content="${SITE + url(lg)}">
<meta property="og:image" content="${SITE}/assets/brand/og-cover.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#07182E">
${SHELL.head(lg)}
<link rel="stylesheet" href="/founder/founder.css?v=20261227a">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body class="pg fdp" data-lang="${lg}">
${SHELL.top(lg, 'csca')}
<main class="pg-main fdp-main">
<section class="fdp-hero">
<nav class="pg-langs" aria-label="Language">${LANGS.map(l => `<a href="${url(l)}" hreflang="${HREF[l]}" lang="${HREF[l]}"${l === lg ? ' aria-current="page"' : ''}>${LN[l]}</a>`).join('')}</nav>
<div class="fdp-pic" id="fdPic">${F.svg(168)}</div>
<div class="fdp-tx"><p class="fdp-t">${esc(L(S.title))}</p>
<h1 lang="${lg === 'ar' ? 'ar' : 'en'}">${esc(name)}</h1>
<p class="fdp-alt" lang="${lg === 'ar' ? 'en' : 'ar'}" dir="${lg === 'ar' ? 'ltr' : 'rtl'}">${esc(lg === 'ar' ? F.en : F.ar)}</p>
<p class="fdp-m">${esc(L(F.motto))}</p>
<div class="pg-actions"><a class="cta" href="/csca/">${esc(L(S.acad))}</a><a class="cta alt" href="${F.profile}">${esc(L(S.prof))}</a></div></div>
</section>
<section class="pg-card" id="fdBio" hidden><h2>${esc(L(S.bio))}</h2><p data-x></p></section>
<section class="pg-card fdp-msg" id="fdMsg" hidden><h2>${esc(L(S.msg))}</h2><blockquote data-x></blockquote><p class="fdp-sign"><span data-sign></span><b>${esc(name)}</b></p></section>
<section class="pg-card"><h2>${esc(L(S.vis))}</h2><p class="fdp-v" id="fdVis">${esc(L(S.visP))}</p></section>
<section class="pg-card"><h2>${esc(L(S.goal))}</h2><ol class="fdp-goals">${S.goals.map((g, i) => `<li><span>${num(i + 1, lg)}</span>${esc(L(g))}</li>`).join('')}</ol></section>
<section class="pg-card"><h2>${esc(L(S.init))}</h2><div class="fdp-init">${INIT.map(([k, d, h]) => `<a href="/csca/${h}"><b>${esc(F.sec(k, lg))}</b><span>${esc(L(d))}</span></a>`).join('')}</div></section>
<section class="pg-card"><h2>${esc(L(S.stat))}</h2><div class="fdp-stats">${S.stats.map(([k, l]) => `<div><b>${num(n[k], lg)}</b><span>${esc(L(l))}</span></div>`).join('')}</div><p class="meta">${esc(L(S.statN))}</p></section>
<section class="pg-card"><h2>${esc(L(S.proj))}</h2><ul>${PROJ.map(p => `<li><a href="${p[0]}">${esc(L(p[1]))}</a></li>`).join('')}</ul>
<h2>${esc(L(S.links))}</h2><ul id="fdLinks"><li><a href="${ORG.sameAs[0]}" rel="noopener" target="_blank">Telegram — @mideast99</a></li><li><a href="${ORG.sameAs[1]}" rel="noopener" target="_blank">WhatsApp</a></li></ul></section>
</main>
${SHELL.foot(lg, `<a href="/csca/">${esc(L(F.academy))}</a>`)}
<script src="/founder/live.js?v=20261227b" defer></script>
</body>
</html>
`;
}
const CSS = `/* founder's page — navy and gold */
.fdp .fdp-hero{position:relative;display:grid;grid-template-columns:auto 1fr;gap:clamp(20px,4vw,52px);align-items:center;padding:clamp(28px,5vw,64px);border-radius:26px;color:#fff;overflow:hidden;background:radial-gradient(700px 360px at 100% 0,rgba(212,175,55,.18),transparent 65%),linear-gradient(120deg,#07182E,#102C4C);border:1px solid rgba(212,175,55,.4)}
.fdp-hero::after{content:"";position:absolute;inset:12px;border:1px solid rgba(212,175,55,.22);border-radius:18px;pointer-events:none}
.fdp-hero .pg-langs{position:absolute;top:26px;inset-inline-end:30px;z-index:2;margin:0}
.fdp-pic{width:168px;height:168px;display:grid;place-items:center}.fdp-pic img{width:168px;height:168px;object-fit:cover;border-radius:50%;border:3px solid #D4AF37;box-shadow:0 0 0 7px rgba(212,175,55,.16)}
.fdp-t{margin:0;color:#D4AF37;font-weight:700}.fdp h1{margin:6px 0 4px;color:#fff;font-size:clamp(25px,4.2vw,44px);line-height:1.35}
.fdp-alt{margin:0;color:#E8D39A;font-weight:600;letter-spacing:.04em;font-size:clamp(14px,1.8vw,18px)}.fdp-alt{text-align:start}[dir=ltr] .fdp-alt{direction:ltr;unicode-bidi:plaintext;text-align:left}[dir=rtl] .fdp-alt{text-align:right}.fdp-m{color:#C9D4E5;margin:12px 0 20px;font-size:17px}
.fdp-v{font-size:18px;line-height:2}.fdp-goals{list-style:none;margin:0;padding:0;display:grid;gap:12px}.fdp-goals li{display:flex;gap:14px;align-items:flex-start;line-height:1.9}.fdp-goals span{flex:none;width:32px;height:32px;border-radius:9px;display:grid;place-items:center;background:#07182E;color:#D4AF37;font-weight:700}
.fdp-init{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}.fdp-init a{display:block;padding:16px 18px;border:1px solid rgba(120,140,170,.3);border-inline-start:3px solid #D4AF37;border-radius:14px;text-decoration:none;color:inherit;background:rgba(120,140,170,.07)}.fdp-init b{display:block;color:inherit}.fdp-init span{font-size:14.5px;opacity:.82}.fdp-init a:hover{border-color:#D4AF37}
.fdp-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;text-align:center}.fdp-stats b{display:block;font-size:30px;color:inherit;line-height:1.3}.fdp-stats span{opacity:.82;font-size:14px}
.fdp-msg blockquote{margin:0;padding-inline-start:18px;border-inline-start:3px solid #D4AF37;font-size:18px;line-height:2.1;white-space:pre-line}.fdp-sign{display:flex;flex-direction:column;align-items:flex-end;gap:4px}.fdp-sign img{max-height:80px}
@media(max-width:700px){.fdp .fdp-hero{grid-template-columns:1fr;text-align:center;justify-items:center;padding-top:76px}.fdp-pic,.fdp-pic img,.fdp-pic svg{width:120px;height:120px}[dir=rtl] .fdp-alt{text-align:center}.fdp .pg-actions{justify-content:center}.fdp-hero .pg-langs{inset-inline:0;justify-content:center}}
`;
const LIVE = `/* Founder's page: shows the biography, message, photo and signature the founder approved in the control center.
   Nothing appears while they are empty or the server is unreachable. */
(function () {
  var s = document.createElement('script'); s.src = '/csca/js/config.js';
  s.onload = function () {
    var C = window.MEEP_CONFIG || {}; if (!C.supabaseUrl || !C.supabaseAnonKey) return;
    var lg = document.body.dataset.lang, $ = function (q) { return document.querySelector(q); }, pick = function (o) { return !o ? '' : typeof o === 'string' ? o : (o[lg] || ''); };
    fetch(C.supabaseUrl.replace(/\\/$/, '') + '/rest/v1/csca_settings?select=key,value&published=is.true&key=like.founder_*', { headers: { apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + C.supabaseAnonKey } })
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (a) {
        var v = {}; a.forEach(function (r) { v[r.key] = r.value || {}; });
        var pg = v.founder_page || {}, img = function (o) { var u = (o || {}).img || ''; return /^data:image\\/(png|jpeg|webp);base64,/.test(u) ? u : ''; };
        function show(id, t) { if (!t) return; var e = document.getElementById(id); e.querySelector('[data-x]').textContent = t; e.hidden = false; }
        show('fdBio', pick(pg.bio)); show('fdMsg', pick((v.founder_message || {}).text));
        if (pick(pg.vision)) $('#fdVis').textContent = pick(pg.vision);
        (Array.isArray(pg.links) ? pg.links : []).forEach(function (x) { if (!/^https:\\/\\//.test(x[1] || '')) return; var l = document.createElement('li'), k = document.createElement('a'); k.href = x[1]; k.textContent = x[0]; k.rel = 'noopener'; k.target = '_blank'; l.appendChild(k); $('#fdLinks').appendChild(l); });
        if (img(v.founder_photo)) { var i = new Image(); i.alt = $('h1').textContent; i.src = img(v.founder_photo); i.onload = function () { var p = $('#fdPic'); p.textContent = ''; p.appendChild(i); }; }
        if (img(v.founder_signature)) { var g = new Image(); g.alt = ''; g.src = img(v.founder_signature); $('[data-sign]').appendChild(g); }
      }).catch(function () {});
  };
  document.head.appendChild(s);
})();
`;
exports.run = write => {
  const n = JSON.parse(fs.readFileSync(path.join(ROOT, 'csca/data/manifest.json'), 'utf8')).n;
  LANGS.forEach(lg => write(path.join(ROOT, url(lg).slice(1), 'index.html'), page(lg, n)));
  write(path.join(ROOT, 'founder/founder.css'), CSS); write(path.join(ROOT, 'founder/live.js'), LIVE);
};
exports.urls = LANGS.map(url);
