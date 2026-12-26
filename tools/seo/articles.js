'use strict';
/* مقالات المنصة: صفحات HTML ثابتة كاملة في /articles/ تقرأها محركات البحث دون جافاسكربت.
   المحتوى في tools/seo/articles-content.js، وهذا الملف يبني:
   - articles/<slug>/index.html لكل مقال (Article + FAQPage + BreadcrumbList)
   - articles/index.html (فهرس المقالات)
   - قسم «أحدث المقالات» في الصفحة الرئيسية (تستدعيه home-cards.js بعد قسم الأدلة)
   يُشغَّل من build.js: node tools/seo/build.js */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const SITE = 'https://middleeast.stream';
const A = require('./articles-content');
const { ORG } = require('./content');
const bbar = require('./bbar');

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = s => String(s).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const url = a => '/articles/' + a.slug + '/';
const dateAr = d => { const [y, m, dd] = d.split('-'); return `${+dd} ${['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][m - 1]} ${y}`; };
const mins = n => n + (n > 10 ? ' دقيقة' : ' دقائق');
const minutes = a => Math.max(3, Math.round(strip(a.lead + ' ' + a.body + ' ' + a.faq.map(x => x.join(' ')).join(' ')).split(' ').length / 180));
const CSS_V = '20261226a';
const ldTag = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const GNAV = [['/articles/', 'المقالات'], ['/csca/guide/', 'دليل CSCA'], ['/csca/', 'أكاديمية CSCA'], ['/scholarships/', 'أدلة المنح'], ['/opportunities/', 'الفرص والمنح'], ['/exchange-exam/', 'امتحان التبادل الثقافي'], ['/opportunities/templates', 'النماذج']];

function shell({ title, desc, canon, ld, body, current, ogType }) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${SITE + canon}">
<meta property="og:type" content="${ogType || 'website'}">
<meta property="og:site_name" content="${esc(ORG.name.ar)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE + canon}">
<meta property="og:image" content="${SITE}/assets/brand/og-cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="منصة الشرق الأوسط التعليمية — اختبار CSCA والمنح الدراسية">
<meta property="og:locale" content="ar_AR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="theme-color" content="#0B1F3A">
<link rel="icon" href="/assets/brand/logo-96.png" type="image/png">
<link rel="alternate" type="application/rss+xml" title="مقالات منصة الشرق الأوسط التعليمية" href="${SITE}/articles/feed.xml">
<link rel="stylesheet" href="/fonts/fonts.css?v=20261211m">
<link rel="stylesheet" href="/csca/guide/guide.css?v=${CSS_V}">
<link rel="stylesheet" href="/articles/articles.css?v=${CSS_V}">
${ldTag(ld)}
</head>
<body>
<header class="top"><div class="wrap"><a class="brand" href="/"><img src="/meep-emblem-sm.png" alt="" width="34" height="34">${esc(ORG.name.ar)}</a>
<nav class="langs" aria-label="روابط سريعة"><a href="/articles/"${current === 'index' ? ' aria-current="page"' : ''}>كل المقالات</a><a href="${ORG.sameAs[0]}" rel="noopener">تيليجرام</a></nav></div></header>
<nav class="gnav" aria-label="أقسام المنصة"><ul>${GNAV.map(([h, t]) => `<li><a href="${h}"${h === '/articles/' && current === 'index' ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></nav>
${body}
<footer class="foot"><div class="wrap cols">
<div><b>${esc(ORG.name.ar)}</b><br>Middle East Educational Platform · MEEP<br><a href="/opportunities/about">عن المنصة</a> · <a href="/opportunities/founder">المؤسس: ${esc(ORG.founder.ar)}</a></div>
<div><b>قنواتنا الرسمية</b><br><a href="${ORG.sameAs[0]}" rel="noopener">قناة تيليجرام</a><br><a href="${ORG.sameAs[1]}" rel="noopener">قناة واتساب</a><br><a href="${ORG.group}" rel="noopener">مجموعة واتساب</a></div>
<div><a href="/articles/">المقالات</a><br><a href="/csca/guide/">دليل CSCA</a><br><a href="/privacy.html">الخصوصية</a> · <a href="/terms.html">الشروط</a></div>
</div></footer>
${bbar('ar', current === 'index' ? 'learn' : 'opps')}
</body>
</html>
`;
}

const orgRef = { '@type': 'Organization', '@id': SITE + '/#org', name: ORG.name.ar, alternateName: [ORG.name.en, 'منصة الشرق الأوسط التعليمية', ORG.short], url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/meep-emblem.png' } };
const crumbsLd = (id, list) => ({ '@type': 'BreadcrumbList', '@id': id + '#bc', itemListElement: list.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) });

function articlePage(a) {
  const u = url(a), abs = SITE + u;
  const toc = [...a.body.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)].map(m => [m[1], strip(m[2])]);
  const rel = a.related.map(s => A.find(x => x.slug === s)).filter(Boolean);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', '@id': abs + '#article', headline: a.h1, name: a.title, description: a.desc, inLanguage: 'ar', datePublished: a.published, dateModified: a.modified,
      image: { '@type': 'ImageObject', url: SITE + '/assets/brand/og-cover.jpg', width: 1200, height: 630 }, author: orgRef, publisher: orgRef,
      mainEntityOfPage: { '@type': 'WebPage', '@id': abs }, articleSection: a.tag, isPartOf: { '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: ORG.name.en },
      citation: a.sources.map(s => s[0]) },
    crumbsLd(abs, [['الرئيسية', '/'], ['المقالات', '/articles/'], [a.h1, u]]),
    { '@type': 'FAQPage', '@id': abs + '#faq', mainEntity: a.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })) }
  ] };
  const body = `<main class="wrap art">
<p class="crumbs"><a href="/">الرئيسية</a> › <a href="/articles/">المقالات</a> › ${esc(a.tag)}</p>
<article>
<h1>${esc(a.h1)}</h1>
<p class="meta"><span class="tag">${esc(a.tag)}</span> نُشر: <time datetime="${a.published}">${dateAr(a.published)}</time>${a.modified !== a.published ? ` · آخر تحديث: <time datetime="${a.modified}">${dateAr(a.modified)}</time>` : ''} · قراءة ${mins(minutes(a))} · إعداد فريق <a href="/opportunities/about">${esc(ORG.name.ar)}</a></p>
<p class="lead">${a.lead}</p>
<nav class="toc" aria-label="محتويات المقال"><b>محتويات المقال</b><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}<li><a href="#faq">أسئلة شائعة</a></li></ol></nav>
${a.body.trim()}
<section class="faq" id="faq-sec"><h2 id="faq">أسئلة شائعة</h2>
${a.faq.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join('\n')}
</section>
<aside class="tg"><b>تصلك المواعيد أولًا بأول</b><span>نعلن فتح المنح ومواعيد الاختبارات في قناتنا على تيليجرام.</span><a class="cta" href="${ORG.sameAs[0]}" rel="noopener">انضم إلى القناة</a></aside>
<p class="meta srcs"><b>المصادر:</b> ${a.sources.map(([h, t]) => `<a href="${esc(h)}" rel="noopener">${esc(t)}</a>`).join(' · ')}</p>
<p class="note">منصة تعليمية مستقلة، غير تابعة لأي جهة مانحة. جمعنا المعلومات من المصادر الرسمية والإعلانات المنشورة حتى تاريخ آخر تحديث، والمرجع الملزم دائمًا هو إعلان الجهة الرسمية للدورة التي تتقدم لها.</p>
</article>
<h2 class="rel-h">مقالات ذات صلة</h2>
<div class="grid">${rel.map(r => `<a class="card" href="${url(r)}"><b>${esc(r.h1)}</b><span>${esc(r.desc)}</span></a>`).join('')}</div>
</main>`;
  return shell({ title: a.title + ' | منصة الشرق الأوسط التعليمية', desc: a.desc, canon: u, ld, body, current: a.slug, ogType: 'article' });
}

function indexPage(list) {
  const title = 'مقالات المنح والدراسة في الخارج واختبار CSCA | منصة الشرق الأوسط التعليمية';
  const desc = 'مقالات عربية موثقة عن منحة الحكومة الصينية ومنحة المجر ومنح التبادل الثقافي لطلاب اليمن واختبار CSCA وكتابة خطة الدراسة، مع المواعيد والمصادر الرسمية.';
  const abs = SITE + '/articles/';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', '@id': abs + '#page', url: abs, name: 'مقالات منصة الشرق الأوسط التعليمية', description: desc, inLanguage: 'ar', isPartOf: { '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/' }, publisher: orgRef,
      mainEntity: { '@type': 'ItemList', itemListElement: list.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + url(a), name: a.h1 })) } },
    crumbsLd(abs, [['الرئيسية', '/'], ['المقالات', '/articles/']])
  ] };
  const body = `<main class="wrap">
<p class="crumbs"><a href="/">الرئيسية</a> › المقالات</p>
<h1>مقالات المنح والدراسة في الخارج</h1>
<p class="lead">أدلة عربية موثقة بالمصادر الرسمية: كيف تقدّم على المنح الكبرى، ومواعيد دورة 2027-2028، واختبار CSCA، وتجهيز ملفك خطوة بخطوة.</p>
<div class="alist">${list.map(a => `<a class="card" href="${url(a)}"><span class="tag">${esc(a.tag)}</span><b>${esc(a.h1)}</b><span>${esc(a.desc)}</span><small><time datetime="${a.modified}">${dateAr(a.modified)}</time> · قراءة ${mins(minutes(a))}</small></a>`).join('\n')}</div>
<h2>أدلة أخرى في المنصة</h2>
<div class="grid">
<a class="card" href="/csca/guide/"><b>دليل اختبار CSCA الشامل</b><span>المنهج والمواد والتسجيل وبنك الأسئلة بالعربية والإنجليزية والصينية.</span></a>
<a class="card" href="/scholarships/"><b>مكتبة أدلة المنح</b><span>أدلة سؤال وجواب للمنح الصينية والتركية والروسية والسعودية وغيرها.</span></a>
<a class="card" href="/opportunities/"><b>الفرص والمنح المفتوحة</b><span>منح البكالوريوس والدراسات العليا وبرامج اللغة مع المواعيد.</span></a>
<a class="card" href="/explore/#/articles"><b>نصائح قصيرة</b><span>بطاقات مختصرة للتحضير والتقديم واختيار الجامعة.</span></a>
</div>
</main>`;
  return shell({ title, desc, canon: '/articles/', ld, body, current: 'index' });
}

function feed(list) {
  const items = list.map(a => `<item><title>${esc(a.h1)}</title><link>${SITE + url(a)}</link><guid>${SITE + url(a)}</guid><pubDate>${new Date(a.published + 'T08:00:00Z').toUTCString()}</pubDate><description>${esc(a.desc)}</description></item>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>مقالات منصة الشرق الأوسط التعليمية</title><link>${SITE}/articles/</link><description>مقالات المنح والدراسة في الخارج واختبار CSCA</description><language>ar</language>\n${items}\n</channel></rss>\n`;
}

/* أحدث المقالات في الصفحة الرئيسية العربية (بعد قسم الأدلة، قبل الخدمات) */
const IC_DOC = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8z"/></svg>';
const IC_CHEV = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
const IC_GO = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17V7h10"/><path d="M17 17 7 7"/></svg>';
function homeBlock() {
  const list = sorted();
  const rows = list.slice(0, 4).map(a => `<a class="hx-row" href="articles/${a.slug}/"><i>${IC_DOC}</i><span class="tx"><b>${esc(a.title)}</b><small><em>${esc(a.tag)}</em><span>· ${dateAr(a.modified)}</span></small></span><span class="hx-chev">${IC_CHEV}</span></a>`).join('');
  return `    <section class="hx-card" id="arts" aria-labelledby="artsT">
      <div class="hx-head"><span class="hx-badge">${IC_DOC}</span><h2 class="hx-title" id="artsT">أحدث المقالات</h2></div>
      <p class="hx-sub">مواعيد دورة 2027-2028 وخطوات التقديم على المنح واختبار CSCA، موثقة بالمصادر الرسمية.</p>
      <div class="hx-body"><div class="hx-list svc two">${rows}</div></div>
      <a class="hx-more" href="articles/"><span>كل المقالات</span><span class="hx-go">${IC_GO}</span></a>
    </section>`;
}

const sorted = () => A.slice().sort((x, y) => y.modified.localeCompare(x.modified) || A.indexOf(x) - A.indexOf(y));
function run(write) {
  const list = sorted();
  for (const a of A) {
    if (a.title.length > 70) console.warn('articles: long title', a.slug, a.title.length);
    if (a.desc.length < 110 || a.desc.length > 170) console.warn('articles: description length', a.slug, a.desc.length);
    for (const r of a.related) if (!A.find(x => x.slug === r)) throw new Error('articles: unknown related ' + r + ' in ' + a.slug);
    write(path.join(ROOT, 'articles', a.slug, 'index.html'), articlePage(a));
  }
  write(path.join(ROOT, 'articles', 'index.html'), indexPage(list));
  write(path.join(ROOT, 'articles', 'feed.xml'), feed(list));
  return { urls: [{ loc: '/articles/', lastmod: list[0].modified }].concat(list.map(a => ({ loc: url(a), lastmod: a.modified }))), list: list.map(a => ({ loc: url(a), h1: a.h1, desc: a.desc })) };
}

module.exports = { run, homeBlock };
