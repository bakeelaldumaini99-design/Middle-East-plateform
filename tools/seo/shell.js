'use strict';
/* الإطار الموحّد للصفحات الداخلية الثابتة (دليل CSCA والمقالات): نفس رأس المنصة وقائمتها وشريطها السفلي
   كما في الرئيسية وصفحات الفرص (opportunities/theme.js يبني الأزرار والقائمة الجانبية والشريط السفلي والبحث).
   المحتوى نفسه يبقى HTML ثابتًا تقرؤه محركات البحث، وشكله من /assets/css/pages.css. */
const { ORG } = require('./content');

const V = { opp: '20261229c', brand: '20261229c', meep: '20261229c', pages: '20261229c', theme: '20261229c', fonts: '20261229c', ds: '20261229c', home: '20261229c' };
const BRAND = {
  ar: { name: 'الشرق الأوسط', sub: 'المنصة التعليمية', logoAlt: 'شعار منصة الشرق الأوسط التعليمية MEEP' },
  en: { name: 'Middle East', sub: 'Educational Platform', logoAlt: 'MEEP — Middle East Educational Platform logo' },
  zh: { name: '中东', sub: '教育平台', logoAlt: 'MEEP 中东教育平台标志' }
};
const NAVL = {
  ar: [['/', 'الرئيسية'], ['/opportunities/', 'الفرص والمنح'], ['/csca/', 'أكاديمية CSCA'], ['/csca/guide/', 'دليل CSCA'], ['/articles/', 'المقالات'], ['/scholarships/', 'مكتبة الأدلة']],
  en: [['/en/', 'Home'], ['/opportunities/', 'Scholarships'], ['/csca/', 'CSCA Academy'], ['/csca/guide/en/', 'CSCA guide']],
  zh: [['/zh/', '首页'], ['/opportunities/', '奖学金'], ['/csca/', 'CSCA学院'], ['/csca/guide/zh/', 'CSCA指南']]
};
const FOOT = {
  ar: { contact: 'تواصل معنا', wa: 'واتساب', tg: 'تيليجرام', waCh: 'قناة واتساب', about: 'عن المنصة', founder: 'المؤسس', privacy: 'الخصوصية', terms: 'الشروط', credits: 'حقوق الصور', copy: '© منصة الشرق الأوسط التعليمية — جميع الحقوق محفوظة' },
  en: { contact: 'Contact us', wa: 'WhatsApp', tg: 'Telegram', waCh: 'WhatsApp channel', about: 'About', founder: 'Founder', privacy: 'Privacy', terms: 'Terms', credits: 'Photo credits', copy: '© Middle East Educational Platform — All rights reserved' },
  zh: { contact: '联系我们', wa: 'WhatsApp', tg: 'Telegram', waCh: 'WhatsApp频道', about: '关于我们', founder: '创始人', privacy: '隐私', terms: '条款', credits: '图片版权', copy: '© 中东教育平台 — 保留所有权利' }
};

/* ما يوضع في <head> بعد الوسوم الوصفية */
function head(lg, o) {
  const home = o && o.page === 'home';
  return `<link rel="icon" href="/assets/brand/favicon-96.png" type="image/png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${lg === 'en' ? ['ibm-plex-sans-arabic-latin-400', 'ibm-plex-sans-arabic-latin-700', 'ibm-plex-sans-arabic-latin-600'].map(f => '<link rel="preload" href="/fonts/' + f + '-normal.woff2" as="font" type="font/woff2" crossorigin>\n').join('') : ''}<link rel="stylesheet" href="/fonts/fonts.css?v=${V.fonts}">
<link rel="stylesheet" href="/opportunities/opp.css?v=${V.opp}">
<link rel="stylesheet" href="/opportunities/brand.css?v=${V.brand}">
<link rel="stylesheet" href="/opportunities/meep.css?v=${V.meep}">
<link rel="stylesheet" href="${home ? '/opportunities/home.css?v=' + V.home : '/assets/css/pages.css?v=' + V.pages}">
<link rel="stylesheet" href="/opportunities/ds.css?v=${V.ds}">
<script src="/opportunities/theme.js?v=${V.theme}"></script>`;
}

/* الرأس + شريط القائمة (theme.js يحوّله إلى القائمة المجمّعة ويضيف أزرار الجوال) */
function top(lg, navKey) {
  const b = BRAND[lg] || BRAND.ar;
  return `<header class="mep-topbar">
  <div class="mep-wrap">
    <a class="pg-logo" href="${lg === 'ar' ? '/' : '/' + lg + '/'}" aria-label="${lg === 'ar' ? 'الرئيسية' : lg === 'zh' ? '首页' : 'Home'}"><img class="mep-logo mep-mark" src="/assets/brand/meep-mark-180.webp" alt="${b.logoAlt}" width="70" height="57"></a>
    <div class="mep-brand mep-b2">
      <div class="mep-h1"><span class="b2-ar">${b.name}</span><i class="b2-sep" aria-hidden="true"></i><b class="b2-meep" lang="en">MEEP</b></div>
      <span class="b2-sub">${b.sub}</span>
    </div>
  </div>
</header>
<nav class="mep-nav" aria-label="${lg === 'ar' ? 'القائمة الرئيسية' : lg === 'zh' ? '主菜单' : 'Main menu'}">
  <div class="mep-wrap">${(NAVL[lg] || NAVL.ar).map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</div>
</nav>
<script>window.MEPNAV && MEPNAV.fill(${JSON.stringify(navKey || '')});</script>`;
}

function foot(lg, extra) {
  const f = FOOT[lg] || FOOT.ar;
  return `<footer class="mep-footer pg-foot">
  <div class="mep-wrap">
    <h3>${f.contact}</h3>
    <div class="mep-social">
      <a href="https://wa.me/967716621214" target="_blank" rel="noopener">${f.wa}</a>
      <a href="${ORG.sameAs[0]}" target="_blank" rel="noopener">${f.tg}</a>
      <a href="${ORG.sameAs[1]}" target="_blank" rel="noopener">${f.waCh}</a>
    </div>
    <p class="pg-foot-links">${extra ? extra + ' · ' : ''}<a href="/opportunities/about">${f.about}</a> · <a href="${lg === 'ar' ? '/founder/' : '/founder/' + lg + '/'}">${f.founder}: ${lg === 'ar' ? ORG.founder.ar : ORG.founder.en}</a> · <a href="/privacy.html">${f.privacy}</a> · <a href="/terms.html">${f.terms}</a> · <a href="/credits/">${f.credits}</a></p>
    <div class="copy">${f.copy}</div>
  </div>
</footer>`;
}

/* يقسم المحتوى عند كل <h2> إلى بطاقات مثل أقسام الرئيسية. ما قبل أول عنوان يصبح بطاقة افتتاحية بلا عنوان */
function cards(html) {
  const parts = html.split(/(?=<h2[\s>])/);
  return parts.map(p => p.trim()).filter(Boolean).map((p, i) => {
    if (i === 0 && !/^<h2[\s>]/.test(p)) return `<section class="pg-card pg-intro">\n${p}\n</section>`;
    const id = (p.match(/^<h2[^>]*\bid="([^"]+)"/) || [])[1];
    return `<section class="pg-card"${id ? ` aria-labelledby="${id}"` : ''}>\n${p}\n</section>`;
  }).join('\n');
}

module.exports = { head, top, foot, cards, V };
