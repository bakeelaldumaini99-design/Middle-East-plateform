'use strict';
/* بطاقات الواجهة الرئيسية بثلاث لغات (ar = /، en = /en/، zh = /zh/):
   البانر الفاخر، البحث، «المنح الدراسية» (الصين أولًا)، الإعلان، «تصفح حسب الفئة»، ثم بطاقات الأقسام بزر «تصفح الكل».
   تُكتب في index.html بين <!--home:cards--> و<!--/home:cards-->، وفي en/index.html وzh/index.html كاملة (tools/seo/home.js).
   الأنماط: opportunities/home.css (تحت body.mh2). السلوك: opportunities/home-ui.js.
   لإخفاء إعلان المنحة: اجعل ANNOUNCE = false ثم شغّل node tools/seo/build.js */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const ANNOUNCE = true;

const T = (ar, en, zh) => ({ ar, en, zh });
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* أيقونات Lucide: نفس مجموعة opportunities/theme.js + ما يلزم هنا */
const I = (() => {
  const line = fs.readFileSync(path.join(ROOT, 'opportunities/theme.js'), 'utf8').split('\n').find(l => /^\s*var ICONS = \{/.test(l));
  if (!line) throw new Error('ICONS not found in theme.js');
  return Object.assign(JSON.parse(line.replace(/^\s*var ICONS = /, '').replace(/;\s*$/, '')), {
    'arrow-ul': '<path d="M7 17V7h10"/><path d="M17 17 7 7"/>',
    'arrow-ur': '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    'chev-l': '<path d="m15 18-6-6 6-6"/>',
    'chev-r': '<path d="m9 18 6-6-6-6"/>',
    'arrow-l': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    'arrow-r': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    'file-check': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m9 15 2 2 4-4"/>',
    chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    headset: '<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/><path d="M21 16v2a4 4 0 0 1-4 4h-5"/>'
  });
})();
const ic = n => { if (!I[n]) throw new Error('icon ' + n); return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>'; };

/* ---------- النصوص ---------- */
const S = {
  qLabel: T('ابحث عن منحة أو جامعة', 'Search for a scholarship or university', '搜索奖学金或大学'), search: T('بحث', 'Search', '搜索'),
  lxQ: T('ابحث عن منحة أو جامعة', 'Search scholarships', '搜索奖学金或大学'),
  lxFilter: T('تصفية المنح حسب الدولة والمرحلة', 'Filter scholarships by country and level', '按国家和学历筛选奖学金'),
  lxT: T('منحتك القادمة تبدأ من هنا', 'Your next scholarship starts here', '你的下一份奖学金，从这里开始'),
  lxLead: T('منح دراسية موثقة من مصادرها الرسمية، تتصدرها المنح الصينية، مع أدلة تأخذك خطوة بخطوة حتى القبول.',
    "Verified scholarships from their official sources, led by China's, with step-by-step guides all the way to admission.",
    '来自官方渠道的可靠奖学金信息，以中国奖学金为首，并附一步步走到录取的申请指南。'),
  lxCta: T('اكتشف ما يناسبك', 'Find your match', '发现适合你的'),
  schT: T('المنح الدراسية', 'Scholarships', '奖学金'),
  allC: T('كل الدول', 'All countries', '全部国家'), byC: T('تصفية المنح حسب الدولة', 'Filter scholarships by country', '按国家筛选奖学金'),
  details: T('عرض التفاصيل', 'View details', '查看详情'), save: T('احفظ المنحة', 'Save scholarship', '收藏奖学金'),
  allSch: T('تصفح جميع المنح الدراسية', 'Browse all scholarships', '查看全部奖学金'),
  annBadge: T('إعلان · فُتح التقديم', 'Announcement · Applications open', '公告 · 申请已开放'),
  annT: T('فُتح باب التقديم على المنحة الصينية الحكومية (CSC) لعام 2027', 'Applications are open for the Chinese Government Scholarship (CSC) 2027', '2027年中国政府奖学金（CSC）现已开放申请'),
  annP: T('منحة كاملة تغطي الرسوم الدراسية والسكن والتأمين الصحي مع مخصص شهري، للبكالوريوس والماجستير والدكتوراه، وتختلف التفاصيل من جامعة لأخرى. تابع الشروط والمواعيد وخطوات التقديم أولًا بأول على قناتنا في تليجرام.',
    "A full scholarship covering tuition, accommodation and health insurance plus a monthly stipend, for bachelor's, master's and PhD students; details vary by university. Follow the requirements, deadlines and application steps on our Telegram channel.",
    '全额奖学金，涵盖学费、住宿和医疗保险，并提供每月生活费，面向本科、硕士和博士，具体以各高校为准。请关注我们的Telegram频道，及时了解申请条件、截止日期和申请步骤。'),
  annTg: T('انضم لقناة التليجرام', 'Join our Telegram channel', '加入Telegram频道'),
  annGuide: T('دليل المنحة الصينية', 'CSC guide (Arabic)', '中国奖学金指南（阿语）'),
  catsT: T('تصفح حسب الفئة', 'Browse by category', '按类别浏览'),
  langNote: T('', 'Most service pages are in Arabic; the CSCA guide and the CSCA Academy are fully available in English.', '多数服务页面为阿拉伯语；CSCA指南和CSCA学院提供完整中文版。'),
  newB: T('جديد', 'New', '新'),
  tabsL: T('نوع الدورات', 'Course type', '课程类型')
};
const CATS = [['explore/#/scholarships', 'grad', T('المنح', 'Scholarships', '奖学金')], ['explore/#/universities', 'landmark', T('الجامعات', 'Universities', '大学')],
  ['explore/#/countries', 'globe', T('الدول', 'Countries', '国家')], ['majors/', 'book', T('التخصصات', 'Majors', '专业')], ['explore/#/courses', 'play', T('الدورات', 'Courses', '课程')],
  ['explore/#/articles', 'news', T('المقالات', 'Articles', '文章')], ['explore/#/services', 'brief', T('الخدمات', 'Services', '服务')], ['explore/#/tests', 'clip', T('الاختبارات', 'Tests', '考试')],
  ['explore/#/jobs', 'users', T('الوظائف', 'Jobs', '工作')], ['explore/#/tools', 'calc', T('الأدوات', 'Tools', '工具')]];

/* card: [id, icon, title, sub, more-link, more-label] */
const C = {
  csca: ['csca-sec', 'flask', T('أكاديمية CSCA', 'CSCA Academy', 'CSCA学院'),
    T('كل ما تحتاجه لاختبار CSCA الصيني: شروحات وبنوك أسئلة واختبارات تجريبية بالحل وسبب الإجابة.', "Everything you need for China's CSCA exam: lessons, question banks and mock exams with solutions and the reason for every answer.", '备考中国CSCA考试所需的一切：课程讲解、题库和模拟考试，每道题都有解析和答案依据。'),
    'csca/', T('ادخل أكاديمية CSCA', 'Open the CSCA Academy', '进入CSCA学院')],
  courses: ['courses', 'play', T('الدورات التدريبية', 'Training courses', '培训课程'),
    T('طوّر مهاراتك بدورات مجانية بشهادات قابلة للتحقق، ومسارات من أشهر المنصات العالمية.', 'Build your skills with free courses and verifiable certificates, plus learning paths from leading global platforms.', '通过免费课程提升技能并获得可验证的证书，还可学习全球知名平台的课程路径。'),
    'academy/', T('تصفح جميع الدورات', 'Browse all courses', '查看全部课程')],
  majors: ['majors-sec', 'compass', T('ابحث عن تخصصك', 'Find your major', '寻找你的专业'),
    T('اختر المرحلة الدراسية التي تطمح إليها، وتعرّف على التخصصات والمنح المتاحة لها.', 'Choose the level you are aiming for and explore the majors and scholarships open to it.', '选择你想攻读的学历层次，了解对应的专业和奖学金。'),
    'majors/', T('تصفح جميع التخصصات', 'Browse all majors', '查看全部专业')],
  tests: ['tests-sec', 'clip', T('دليل الاختبارات الدولية', 'International tests guide', '国际考试指南'),
    T('تعرّف على متطلبات القبول اللغوية والأكاديمية: IELTS وTOEFL وHSK وCSCA وغيرها.', 'Learn the language and academic admission requirements: IELTS, TOEFL, HSK, CSCA and more.', '了解语言和学术入学要求：IELTS、TOEFL、HSK、CSCA等。'),
    'explore/#/tests', T('تصفح جميع الاختبارات', 'Browse all tests', '查看全部考试')],
  unis: ['unis-sec', 'landmark', T('ابحث عن جامعتك', 'Find your university', '寻找你的大学'),
    T('استكشف آلاف الجامعات حول العالم، وتعرّف على تخصصاتها ومنحها وتفاصيل القبول فيها.', 'Explore thousands of universities worldwide, with their majors, scholarships and admission details.', '探索全球数千所大学，了解其专业、奖学金和录取信息。'),
    'explore/#/universities', T('عرض قائمة الجامعات الكاملة', 'View the full university list', '查看完整大学列表')],
  dest: ['dest-sec', 'globe', T('ابحث عن وجهتك الدراسية', 'Find your study destination', '寻找你的留学目的地'),
    T('اكتشف أفضل الدول للدراسة في الخارج، وتعرّف على تكاليف المعيشة والفرص التعليمية فيها.', 'Discover the best countries to study abroad, with their living costs and education opportunities.', '发现最适合留学的国家，了解当地的生活成本和教育机会。'),
    'explore/#/countries', T('تصفح جميع الوجهات والدول', 'Browse all destinations', '查看全部目的地')],
  jobs: ['jobs-sec', 'brief', T('الوظائف والتدريب', 'Jobs & training', '工作与实习'),
    T('استكشف الوظائف والتدريب وبرامج الخريجين في مساحة مهنية واحدة.', 'Explore jobs, internships and graduate programs in one career space.', '在同一个职业空间中浏览工作、实习和毕业生项目。'),
    'explore/#/jobs', T('استكشف الفرص المهنية', 'Explore career opportunities', '探索职业机会')],
  know: ['know', 'book', T('منصة المعرفة والأدلة', 'Knowledge & guides', '知识与指南'),
    T('أدلة سؤال وجواب تأخذك خطوة بخطوة في التقديم على أشهر المنح الدراسية.', 'Step-by-step Q&A guides to applying for the best-known scholarships (in Arabic).', '一步步讲解知名奖学金申请的问答指南（阿拉伯语）。'),
    'scholarships/', T('المزيد من الأدلة والمقالات', 'More guides and articles', '更多指南和文章')],
  svc: ['svc', 'headset', T('خدمات المنصة', 'Platform services', '平台服务'),
    T('خدمات طلابية مجانية تساعدك في تجهيز ملفك والتقديم بثقة.', 'Free student services to help you prepare your file and apply with confidence.', '免费学生服务，帮助你准备申请材料，自信地提交申请。'),
    'explore/#/services', T('تصفح جميع الخدمات', 'Browse all services', '查看全部服务')],
  tools: ['tools-sec', 'calc', T('أدوات المنصة', 'Platform tools', '平台工具'),
    T('أدوات ذكية وحاسبات للمقارنة والتخطيط والتقديم واتخاذ القرار.', 'Smart tools and calculators for comparing, planning, applying and deciding.', '用于比较、规划、申请和决策的智能工具与计算器。'),
    'explore/#/tools', T('تصفح أدوات المنصة', 'Browse platform tools', '查看全部工具')],
  journey: ['journey', 'compass', T('كيف تبدأ رحلتك الأكاديمية؟', 'How do you start your academic journey?', '如何开启你的留学之旅？'),
    T('خطوات منظمة ومتكاملة ترشدك من تحديد الهدف حتى الالتحاق بالجامعة.', 'Clear, connected steps that guide you from setting a goal to enrolling at university.', '从确定目标到入学的清晰、连贯的步骤。'),
    'guide.html', T('تصفح الخطوات', 'Browse the steps', '查看步骤')]
};

/* ---------- المنح الدراسية في أعلى الرئيسية ----------
   البيانات: opportunities/scholarships-index.js (يولّده tools/build-scholarships-index.js من بذور الدليل بعد سياسة المحتوى).
   الترتيب: الصين أولًا ثم بقية الدول بعدد منحها. بطاقة كبيرة بصورة لأول منحة في كل دولة، وبقية منحها صفوف مختصرة.
   «كل الدول» يعرض أهم المنح الصينية فقط؛ اختيار دولة يعرض كل منحها (opportunities/home-ui.js). */
const SCH_IMG = { CN: ['assets/lux/sch-cn.webp', 804, 446], TR: ['assets/lux/sch-tr.webp', 803, 423], MY: ['assets/lux/sch-my.webp', 840, 472], HU: ['assets/lux/sch-hu.webp', 900, 506] };
const SCH_ZH = { CN: '中国', TR: '土耳其', MY: '马来西亚', HU: '匈牙利', RU: '俄罗斯', KZ: '哈萨克斯坦', SA: '沙特阿拉伯', DE: '德国', CU: '古巴', DZ: '阿尔及利亚', MA: '摩洛哥', TN: '突尼斯' };
const LVL = { 'بكالوريوس': T('بكالوريوس', 'Bachelor', '本科'), 'ماجستير': T('ماجستير', "Master's", '硕士'), 'دكتوراه': T('دكتوراه', 'PhD', '博士') };
const CN_TOP = 4;
let SCH_CACHE = null;
function schData() {
  if (SCH_CACHE) return SCH_CACHE;
  const w = {}; const c = { window: w }; require('vm').createContext(c);
  require('vm').runInContext(fs.readFileSync(path.join(ROOT, 'opportunities/scholarships-index.js'), 'utf8'), c);
  const rows = require('../policy').clean(w.MEP_SCHOLARSHIPS || []), names = {};
  (w.MEP_SCH_COUNTRIES || []).forEach(x => { names[x.c] = x.n; });
  if (!rows.length) throw new Error('scholarships index is empty');
  return (SCH_CACHE = { rows, names });
}
function moreTxt(lg, n, cn) {
  if (lg === 'en') return `+${n} more in ${cn}`;
  if (lg === 'zh') return `${cn}还有${n}项奖学金`;
  return n === 1 ? `منحة أخرى في ${cn}` : n === 2 ? `منحتان أخريان في ${cn}` : n <= 10 ? `${n} منح أخرى في ${cn}` : `${n} منحة أخرى في ${cn}`;
}
function schSection(lg, u, L) {
  const D = schData(), ar = lg === 'ar';
  const tt = o => (o ? (lg === 'ar' ? o.ar || o.en : o[lg] || o.en || o.ar) : '') || '';
  const cname = c => (lg === 'zh' && SCH_ZH[c]) || (D.names[c] || [])[ar ? 0 : 1] || c;
  const by = {};
  D.rows.forEach(r => { (by[r.country] = by[r.country] || []).push(r); });
  const cs = Object.keys(by).sort((a, b) => (b === 'CN') - (a === 'CN') || by[b].length - by[a].length || a.localeCompare(b));
  cs.forEach(c => by[c].sort((a, b) => (a.position || 0) - (b.position || 0)));
  const fl = c => fs.existsSync(path.join(ROOT, 'assets/flags/' + c.toLowerCase() + '.svg')) ? `<img class="lx-fl" src="${u('assets/flags/' + c.toLowerCase() + '.svg')}" alt="" width="22" height="16">` : '';
  const lv = r => Object.keys(LVL).filter(k => (r.tags || []).indexOf(k) >= 0).map(k => esc(L(LVL[k]))).join(' • ');
  const href = r => u('explore/#/scholarships/' + encodeURIComponent(r.slug));
  const grp = (c, gi) => {
    const list = by[c], f = list[0], img = SCH_IMG[c] || ['assets/scholar/graduate.webp', 800, 500];
    const rest = list.slice(1), shown = c === 'CN' ? Math.min(CN_TOP, rest.length) : 0, more = rest.length - shown;
    return `      <div class="lx-grp" data-c="${c}">
        <article class="lx-card">
          <a class="lx-ln" href="${esc(href(f))}">
            <img class="lx-ph" src="${u(img[0])}" width="${img[1]}" height="${img[2]}" alt=""${gi ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>
            <span class="lx-ct"><span>${esc(cname(c))}</span>${fl(c)}</span>
            <span class="lx-cap"><b class="lx-t">${esc(tt(f.title))}</b>${lv(f) ? `<span class="lx-lv">${lv(f)}</span>` : ''}<span class="lx-more">${esc(L(S.details))}${ic(ar ? 'arrow-l' : 'arrow-r')}</span></span>
          </a>
          <button type="button" class="lx-bm" data-fav="scholarship:${esc(f.slug)}" aria-pressed="false" aria-label="${esc(L(S.save))}: ${esc(tt(f.title))}">${ic('bookmark')}</button>
        </article>
${rest.length ? `        <div class="lx-rows${shown ? '' : ' x'}">
${rest.map((r, i) => `          <a class="lx-row${i < shown ? ' top' : ''}" href="${esc(href(r))}"><i>${ic('grad')}</i><span class="tx"><b>${esc(tt(r.title))}</b>${lv(r) ? `<small>${lv(r)}</small>` : ''}</span><span class="hx-chev">${ic(ar ? 'chev-l' : 'chev-r')}</span></a>`).join('\n')}
        </div>
` : ''}${more > 0 ? `        <a class="lx-gmore" href="${u('explore/#/scholarships?c=' + c)}" data-c="${c}"><span>${esc(moreTxt(lg, more, cname(c)))}</span>${ic(ar ? 'chev-l' : 'chev-r')}</a>
` : ''}      </div>`;
  };
  const chips = [`<button type="button" class="lx-chip" data-c="" aria-pressed="true"><span>${esc(L(S.allC))}</span></button>`]
    .concat(cs.map(c => `<button type="button" class="lx-chip" data-c="${c}" aria-pressed="false"><span>${esc(cname(c))}</span>${fl(c)}</button>`));
  return `    <section class="lx-sch" id="sch" data-f="" aria-labelledby="schT">
      <div class="lx-chips" role="group" aria-label="${esc(L(S.byC))}">
        ${chips.join('\n        ')}
      </div>
      <h2 class="lx-h" id="schT"><span>${esc(L(S.schT))}</span></h2>
      <div class="lx-grps">
${cs.map(grp).join('\n')}
      </div>
      <a class="lx-all" href="${u('explore/#/scholarships')}"><span>${esc(L(S.allSch))}</span><span class="lx-n">${D.rows.length}</span>${ic(ar ? 'arrow-l' : 'arrow-r')}</a>
    </section>`;
}

/* ---------- البناء ---------- */
function cards(lg, opts) {
  const ar = lg === 'ar', B = ar ? '' : '/';                                  // روابط نسبية في العربية، مطلقة في /en/ و/zh/
  const L = o => (o && typeof o === 'object' ? o[lg] : o);
  const u = h => /^(https?:|#|\/)/.test(h) ? h : B + h;
  const app = (hash) => (ar ? 'csca/' : '/csca/?lang=' + lg) + (hash || '');  // تطبيق CSCA يفتح بلغة الصفحة
  const guideP = (p) => (ar ? 'csca/guide/' : '/csca/guide/' + lg + '/') + (p || '');
  const go = ar ? 'arrow-ul' : 'arrow-ur', chev = ar ? 'chev-l' : 'chev-r';
  const more = (href, label) => `<a class="hx-more" href="${esc(u(href))}"><span>${esc(L(label))}</span><span class="hx-go">${ic(go)}</span></a>`;
  const card = (c, body, moreHref) => `    <section class="hx-card" id="${c[0]}" aria-labelledby="${c[0]}T">
      <div class="hx-head"><span class="hx-badge">${ic(c[1])}</span><h2 class="hx-title" id="${c[0]}T">${esc(L(c[2]))}</h2></div>
      <p class="hx-sub">${esc(L(c[3]))}</p>
${body ? '      <div class="hx-body">' + body + '</div>\n' : ''}      ${more(moreHref || c[4], c[5])}
    </section>`;
  const tile = ([href, icon, label, adv]) => adv && ar
    ? `<button type="button" class="hx-tile" data-adv="1"><i>${ic(icon)}</i><span>${esc(L(label))}</span></button>`
    : `<a class="hx-tile" href="${esc(u(href))}"><i>${ic(icon)}</i><span>${esc(L(label))}</span></a>`;
  const row = (href, iconOrImg, title, small, extra = '') => `<a class="hx-row" href="${esc(u(href))}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ''}>${iconOrImg}<span class="tx"><b>${title}</b>${small ? '<small>' + small + '</small>' : ''}</span><span class="hx-chev">${ic(chev)}</span></a>${extra}`;
  const out = [];

  // البانر الفاخر (مرجع التصميم: كحلي وذهبي)
  out.push(`    <section class="lx-hero" aria-labelledby="lxT">
      <img class="lx-art" src="${u('assets/lux/hero-pavilion.webp')}" width="512" height="293" alt="" fetchpriority="high" decoding="async">
      <div class="lx-tx">
        <h1 id="lxT">${esc(L(S.lxT))}</h1>
        <p class="lx-lead">${esc(L(S.lxLead))}</p>
        <a class="lx-cta" href="${u('explore/#/scholarships')}"${ar ? ' data-adv="1"' : ''}><span>${esc(L(S.lxCta))}</span></a>
      </div>
    </section>`);

  // البحث + زر التصفية
  out.push(`    <form class="lx-search" role="search" action="${u('explore/')}" id="hxSearch">
      <label class="lx-sf"><span class="hx-sr">${esc(L(S.qLabel))}</span><input type="search" name="q" placeholder="${esc(L(S.lxQ))}" autocomplete="off" enterkeyhint="search"><button type="submit" aria-label="${esc(L(S.search))}">${ic('search')}</button></label>
      <a class="lx-filter" href="${u('explore/#/scholarships')}" aria-label="${esc(L(S.lxFilter))}" title="${esc(L(S.lxFilter))}">${ic('sliders')}</a>
    </form>`);

  // المنح الدراسية: الصين أولًا ثم بقية الدول (من opportunities/scholarships-index.js)
  out.push(schSection(lg, u, L));

  // إعلان المنحة الصينية
  if (ANNOUNCE) out.push(`    <!--announce:csc-2027 — إعلان فتح المنحة الصينية. لإخفائه: ANNOUNCE = false في tools/seo/home-cards.js -->
    <section class="mep-wrap ann-wrap" aria-labelledby="annCscT">
      <div class="ann">
        <span class="ann-ic">${ic('grad')}</span>
        <div class="ann-tx">
          <span class="ann-badge"><i></i>${esc(L(S.annBadge))}</span>
          <h2 id="annCscT">${esc(L(S.annT))}</h2>
          <p>${esc(L(S.annP))}</p>
        </div>
        <div class="ann-act">
          <a class="ann-btn" href="https://t.me/mideast99" target="_blank" rel="noopener">${ic('send')}<span>${esc(L(S.annTg))}</span><small dir="ltr">t.me/mideast99</small></a>
          <a class="ann-btn ghost" href="${u('scholarships/china-comprehensive.html')}">${ic('book')}<span>${esc(L(S.annGuide))}</span></a>
        </div>
      </div>
    </section>
    <!--/announce:csc-2027-->`);

  // الفئات
  out.push(`    <section class="hx-card" id="cats" aria-labelledby="catsT">
      <h2 class="hx-cats-h" id="catsT">${esc(L(S.catsT))}</h2>
      <div class="hx-cats">
${CATS.map(([h, i, t]) => `        <a class="hx-cat" href="${u(h)}"><i>${ic(i)}</i><span>${esc(L(t))}</span></a>`).join('\n')}
      </div>${ar ? '' : `\n      <p class="hx-note">${esc(L(S.langNote))}</p>`}
    </section>`);

  // CSCA
  const csca = [[app('#/mocks'), 'star', T('نماذج اختبار ديسمبر ٢٠٢٦ محلولة', 'December 2026 exam papers, solved', '2026年12月考试真题（附解析）'), T('الرياضيات والفيزياء والكيمياء مع سبب كل إجابة', 'Mathematics, physics and chemistry with the reason for each answer', '数学、物理、化学，每题附答案依据'), true],
    [app('#/bank'), 'library', T('بنك الأسئلة مع الشرح', 'Question bank with explanations', '带解析的题库'), T('آلاف الأسئلة مصنفة حسب المادة والدرس', 'Thousands of questions by subject and lesson', '数千道题，按科目和课程分类')],
    [app('#/mocks'), 'timer', T('اختبارات تجريبية بتوقيت حقيقي', 'Timed mock exams', '限时模拟考试'), T('نفس عدد الأسئلة والزمن في الاختبار الفعلي', 'Same number of questions and time as the real exam', '题量和时长与正式考试相同')],
    [guideP(), 'compass', T('الدليل الشامل لاختبار CSCA', 'The complete CSCA guide', 'CSCA完整指南'), T('المواد والمواعيد وطريقة التسجيل والاستعداد', 'Subjects, dates, registration and preparation', '考试科目、日期、报名与备考')]];
  const gl = [['mathematics/', T('الرياضيات', 'Mathematics', '数学')], ['physics/', T('الفيزياء', 'Physics', '物理')], ['chemistry/', T('الكيمياء', 'Chemistry', '化学')],
    ['question-bank/', T('بنك الأسئلة', 'Question bank', '题库')], ['mock-exams/', T('الاختبارات التجريبية', 'Mock exams', '模拟考试')]];
  const other = ar ? '<a href="csca/guide/en/" hreflang="en">English</a> · <a href="csca/guide/zh/" hreflang="zh-Hans">中文</a>'
    : `<a href="/csca/guide/" hreflang="ar" lang="ar">العربية</a> · ` + (lg === 'en' ? '<a href="/csca/guide/zh/" hreflang="zh-Hans" lang="zh-Hans">中文</a>' : '<a href="/csca/guide/en/" hreflang="en" lang="en">English</a>');
  out.push(card(C.csca, '<div class="hx-list">' + csca.map(([h, i, t, s, n]) => row(h, `<i>${ic(i)}</i>`, esc(L(t)) + (n ? `<span class="hx-new">${esc(L(S.newB))}</span>` : ''), esc(L(s)))).join('') + '</div>' +
    `<p class="hx-note">${esc(L(T('دليل اختبار CSCA', 'CSCA guide', 'CSCA指南')))}: ${gl.map(([p, t]) => `<a href="${guideP(p)}">${esc(L(t))}</a>`).join(' · ')} · ${other}</p>`, app()));

  // الدورات (تبويبان)
  const acad = [['ai', T('الذكاء الاصطناعي', 'Artificial intelligence', '人工智能')], ['code', T('البرمجة', 'Programming', '编程')], ['lang', T('اللغات', 'Languages', '语言')], ['biz', T('الأعمال والإدارة', 'Business', '商业与管理')]];
  const plats = ['CS50 من هارفارد|CS50 (Harvard)|哈佛CS50', 'Kaggle Learn', 'freeCodeCamp', 'Elements of AI', 'Google ML Crash Course', 'fast.ai', 'Full Stack Open'];
  out.push(card(C.courses,
    `<div class="hx-tabs" role="tablist" aria-label="${esc(L(S.tabsL))}"><button type="button" role="tab" id="crsT1" aria-controls="crsP1" aria-selected="true">${ic('award')}<span>${esc(L(T('دورات الأكاديمية', 'Academy courses', '学院课程')))}</span></button><button type="button" role="tab" id="crsT2" aria-controls="crsP2" aria-selected="false" tabindex="-1">${ic('globe')}<span>${esc(L(T('منصات عالمية', 'Global platforms', '全球平台')))}</span></button></div>` +
    `<div class="hx-panel" role="tabpanel" id="crsP1" aria-labelledby="crsT1"><div class="hx-imgs">` + acad.map(([k, t]) => `<a class="hx-img" href="${u('academy/#/cat/' + k)}"><img src="${u('assets/academy/cat-' + k + '.webp')}" alt="" loading="lazy" decoding="async"><span>${esc(L(t))}</span></a>`).join('') + '</div></div>' +
    `<div class="hx-panel" role="tabpanel" id="crsP2" aria-labelledby="crsT2" hidden><div class="hx-chips">` + plats.map(p => { const x = p.split('|'); const t = x.length === 3 ? x[{ ar: 0, en: 1, zh: 2 }[lg]] : x[0]; return `<a class="hx-chip" href="${u('academy/#/global')}"${ar && x.length !== 3 ? ' lang="en"' : ''}>${esc(t)}</a>`; }).join('') + '</div>' +
    `<p class="hx-note">${esc(L(T('دورات مجانية مختارة من منصات عالمية، مع ترجمة الوصف وخطة دراسة بالعربية.', 'Free courses selected from global platforms, with an Arabic description and study plan.', '精选自全球平台的免费课程，附阿拉伯语介绍和学习计划。')))}</p></div>`));

  // التخصصات
  const N = opts.majors;
  const deg = [['opportunities/bachelor.html', 'assets/scholar/bachelor.webp', T('البكالوريوس', "Bachelor's", '本科'), T('منح كاملة', 'Full scholarships', '全额奖学金')],
    ['opportunities/graduate.html', 'assets/scholar/graduate.webp', T('الماجستير والدكتوراه', "Master's & PhD", '硕士与博士'), T('دراسات عليا', 'Graduate', '研究生')],
    ['opportunities/china-language.html', 'assets/scholar/china-language.webp', T('اللغة الصينية', 'Chinese language', '汉语'), T('سنة تحضيرية', 'Preparatory year', '预科')],
    ['majors/', 'assets/academy/cat-acad.webp', T('دليل التخصصات', 'Majors guide', '专业指南'), T(N + ' تخصصًا', N + ' majors', N + '个专业')]];
  out.push(card(C.majors, '<div class="hx-scroll">' + deg.map(([h, img, t, p]) => `<a class="hx-deg" href="${u(h)}"><span class="ph"><img src="${u(img)}" alt="" loading="lazy" decoding="async"><i>${ic(go)}</i></span><span class="ft"><b>${esc(L(t))}</b><span class="hx-pill">${esc(L(p))}</span></span></a>`).join('') + '</div>'));

  // بطاقتان متجاورتان
  out.push('    <div class="hx-pair">\n' + card(C.tests, '') + '\n' + card(C.unis, '') + '\n    </div>');
  out.push('    <div class="hx-pair">\n' + card(C.dest, '') + '\n' + card(C.jobs, '') + '\n    </div>');

  // الأدلة
  const guides = [['scholarships/china-comprehensive.html', 'cn', T('الدليل الشامل للتقديم على المنح الصينية', 'Complete guide to Chinese scholarships', '中国奖学金申请完整指南')],
    ['scholarships/turkiye-application.html', 'tr', T('دليل التقديم على المنح التركية', 'Applying for Turkish scholarships', '土耳其奖学金申请指南')],
    ['scholarships/russia-government.html', 'ru', T('الدليل الشامل لمنحة الحكومة الروسية', 'Russian Government Scholarship guide', '俄罗斯政府奖学金指南')],
    ['scholarships/germany-guide.html', 'de', T('دليل الطالب للدراسة في ألمانيا', 'Studying in Germany: a student guide', '德国留学学生指南')]];
  out.push(card(C.know, '<div class="hx-list two">' + guides.map(([h, c, t]) => row(h, `<img src="${u('assets/scholar/land/' + c + '.webp')}" alt="" loading="lazy" decoding="async" width="96" height="72">`, esc(L(t)),
    `<em>${ic('book')}${esc(L(T('دليل سؤال وجواب', 'Q&A guide', '问答指南')))}</em><span>· ${esc(L(T('منصة الشرق الأوسط', 'in Arabic', '阿拉伯语')))}</span>`)).join('') + '</div>'));

  // أحدث المقالات (عربية فقط) — من tools/seo/articles-content.js
  if (lg === 'ar') out.push(require('./articles').homeBlock());

  // الخدمات
  const svc = [['opportunities/file-prep.html', 'file-check', T('تجهيز ملف المنحة وقوائم التحقق', 'Scholarship file & checklists', '奖学金材料与清单')],
    ['opportunities/templates.html', 'file', T('نماذج Word جاهزة للتقديم', 'Ready-made Word templates', '现成的Word申请模板')],
    ['exchange-exam/', 'clip', T('التحضير لامتحان التبادل الثقافي', 'Cultural exchange exam prep', '文化交流考试备考')],
    ['https://wa.me/967716621214', 'msg', T('استشارة مباشرة عبر واتساب', 'Direct advice on WhatsApp', 'WhatsApp直接咨询')]];
  out.push(card(C.svc, '<div class="hx-list svc two">' + svc.map(([h, i, t]) => row(h, `<i>${ic(i)}</i>`, esc(L(t)), '')).join('') + '</div>'));

  // الأدوات
  const tools = [['opportunities/compare.html', 'scale', T('مقارنة المنح', 'Compare scholarships', '奖学金对比')], ['opportunities/calendar.html', 'calendar', T('الرزنامة الأكاديمية', 'Academic calendar', '学术日历')],
    ['opportunities/map.html', 'map', T('خريطة الجامعات', 'University map', '大学地图')], ['opportunities/compress.html', 'shrink', T('ضغط ملفات التقديم', 'Compress application files', '压缩申请文件')],
    ['study-timer/', 'timer', T('مؤقت المذاكرة', 'Study timer', '学习计时器')],
    ar ? ['#advisor', 'bot', T('المستشار الذكي', '', ''), true] : [app(), 'bot', T('', 'CSCA AI tutor', 'CSCA AI助教')]];
  out.push(card(C.tools, '<div class="hx-tiles soft">' + tools.map(tile).join('') + '</div>'));

  // الرحلة
  const steps = [['majors/', 'target', T('حدّد هدفك وتخصصك', 'Set your goal and major', '确定目标和专业')], ['opportunities/compare.html', 'search', T('اكتشف وقارن المنح', 'Discover and compare scholarships', '发现并比较奖学金')],
    ['scholarships/general-application-guide.html', 'file-check', T('تحقق من الشروط والمتطلبات', 'Check eligibility and requirements', '核对条件和要求')],
    ['opportunities/file-prep.html', 'sparkles', T('جهّز ملف المنحة', 'Prepare your application file', '准备申请材料')], [ar ? 'csca/' : guideP(), 'clip', T('استعد للاختبارات', 'Prepare for the exams', '备考')],
    ['guide.html', 'plane', T('سافر وابدأ دراستك', 'Travel and start studying', '出发并开始学业')]];
  out.push(card(C.journey, '<div class="hx-tiles">' + steps.map(tile).join('') + '</div>'));

  return out.join('\n');
}

function majorsCount() {
  const w = {}; const vm = require('vm'); const c = { window: w }; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'majors/data.js'), 'utf8'), c);
  const n = (w.MEP_MAJORS && w.MEP_MAJORS.list || []).length;
  if (!n) throw new Error('majors count');
  return n;
}

module.exports = { cards, majorsCount, ic };
