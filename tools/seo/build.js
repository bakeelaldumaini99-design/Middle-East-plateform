#!/usr/bin/env node
/* Static SEO build for middleeast.stream (no dependencies, Node 18+).
   - Reads the real CSCA data the app uses (csca/js/*.js, csca/js/bank/*.js) in a sandbox.
   - Writes crawlable trilingual pages to csca/guide/ (ar at /csca/guide/, en at /csca/guide/en/, zh at /csca/guide/zh/).
   - Writes csca/guide/stats.json, sitemap.xml and llms.txt from the same numbers.
   - Inserts canonical / Open Graph / Twitter / JSON-LD blocks into the existing public pages
     between <!--seo:start--> and <!--seo:end--> (idempotent).
   Usage:  node tools/seo/build.js          (write everything)
           node tools/seo/build.js --check  (exit 1 if committed stats/pages are out of date) */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), cp = require('child_process');
const C = require('./content');
const SHELL = require('./shell');
const { T, UI, SUBJ, ORG, PAGES, NAV, NAVL, SRC, REVIEWED } = C;

const ROOT = path.resolve(__dirname, '../..');
const SITE = 'https://middleeast.stream';
const OG_ALT = { ar: 'منصة الشرق الأوسط التعليمية — اختبار CSCA والمنح الدراسية', en: 'Middle East Educational Platform — CSCA exam prep and scholarships', zh: '中东教育平台 — CSCA备考与奖学金' };
const LANGS = ['ar', 'en', 'zh'];
const HREF = { ar: 'ar', en: 'en', zh: 'zh-Hans' };
const LOCALE = { ar: 'ar_AR', en: 'en_US', zh: 'zh_CN' };
const DIR = { ar: 'rtl', en: 'ltr', zh: 'ltr' };
const CHECK = process.argv.includes('--check');
const SUBJECTS = ['math', 'physics', 'chemistry', 'chinese'];
const SLUG = { math: 'mathematics', physics: 'physics', chemistry: 'chemistry', chinese: 'chinese' };

/* ---------- data ---------- */
function loadData() {
  /* the CSCA content files, in load order (csca/sources.json; the browser gets them split by tools/csca/build.js) */
  const SRC = JSON.parse(fs.readFileSync(path.join(ROOT, 'csca/sources.json'), 'utf8'));
  const files = [].concat(SRC.core, SRC.zh, ...Object.values(SRC.lessons), SRC.sims, SRC.bank, [SRC.generator], SRC.words)
    .filter(s => !/\/(app|academy|features|assistant|config)\.js$/.test(s));
  const win = { BANK: [] };
  const ctx = { window: win, console, navigator: {}, location: { search: '', hash: '' },
    localStorage: { getItem() { return null; }, setItem() {} },
    document: { addEventListener() {}, querySelector() { return null; }, createElement() { return { style: {} }; } } };
  ctx.self = win; vm.createContext(ctx);
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(ROOT, 'csca', f), 'utf8'), ctx, { filename: f });
  if (!win.BANK.length || !win.CURRICULUM || !win.MathR) throw new Error('CSCA data failed to load');
  return win;
}
const W = loadData();
const B = W.BANK, CUR = W.CURRICULUM, EX = W.EXAMS, LES = W.LESSONS;
/* The app adds QGEN.build() (deterministic, template-built questions with explanations) to the bank at start-up (csca/js/app.js). */
const G = W.QGEN ? W.QGEN.build() : [], ALL = bankOf();
/* The counts are those of the published bank (csca/data, written by tools/csca/build.js): unique approved questions only,
   without repeated copies and without questions outside the published syllabus. */
function bankOf() {
  const C = path.join(ROOT, 'csca'), M = JSON.parse(fs.readFileSync(path.join(C, 'data/manifest.json'), 'utf8')), { unpack } = require('../csca/pack.js');
  const not = new Set(JSON.parse(fs.readFileSync(path.join(C, M.quality), 'utf8')).not), pos = new Map(B.concat(G).map((q, i) => [q.id, i]));
  const all = Object.values(M.units).flatMap(u => unpack(JSON.parse(fs.readFileSync(path.join(C, u.f), 'utf8')))).filter(q => !not.has(q.id));
  if (all.length !== M.n.uniq) throw new Error('bank count differs: ' + all.length + ' / ' + M.n.uniq);
  return all.sort((a, b) => (pos.has(a.id) ? pos.get(a.id) : 1e6 + a._i) - (pos.has(b.id) ? pos.get(b.id) : 1e6 + b._i));
}
const PAPER_KINDS = { recalled: 1, official: 1, mock: 1 };
const kindOf = q => q.src && q.src.k === 'exam' ? (EX[q.src.exam] || {}).kind || 'book' : 'trial';

function gitDate(p) {
  try { return cp.execSync('git log -1 --format=%cs -- ' + p, { cwd: ROOT }).toString().trim() || REVIEWED; } catch (e) { return REVIEWED; }
}
const DATA_DATE = gitDate('csca/js');
const MODIFIED = DATA_DATE > REVIEWED ? DATA_DATE : REVIEWED;

const IDS = new Set(B.map(q => q.id));
function computeStats() {
  const s = { total: ALL.length, curated: ALL.filter(q => IDS.has(q.id)).length, generated: ALL.filter(q => !IDS.has(q.id)).length, explained: ALL.filter(q => q.e && (q.e.en || q.e.ar)).length, bySubject: {}, byKind: {}, byDifficulty: {},
    papers: 0, paperQuestions: 0, units: 0, lessons: 0, simulations: Object.keys(W.SIMS || {}).length,
    glossaryTerms: 0, languages: ['ar', 'en', 'zh'], dataUpdated: DATA_DATE };
  for (const q of ALL) {
    s.bySubject[q.s] = (s.bySubject[q.s] || 0) + 1;
    const k = kindOf(q); s.byKind[k] = (s.byKind[k] || 0) + 1;
    s.byDifficulty[q.d] = (s.byDifficulty[q.d] || 0) + 1;
    if (PAPER_KINDS[k]) s.paperQuestions++;
  }
  s.papers = paperList().length;
  s.subjects = {};
  for (const sub of CUR.subjects) {
    const lessons = sub.units.reduce((a, u) => a + u.lessons.length, 0);
    s.units += sub.units.length; s.lessons += lessons;
    s.subjects[sub.id] = { units: sub.units.length, lessons, questions: s.bySubject[sub.id] || 0,
      simulations: sub.units.reduce((a, u) => a + u.lessons.filter(l => l.sim && l.sim !== 'none').length, 0) };
  }
  for (const k of Object.keys(W.WORDBANK || {})) s.glossaryTerms += W.WORDBANK[k].length;
  return s;
}
function paperList() {
  const m = new Map();
  for (const q of B) {
    if (!(q.src && q.src.k === 'exam')) continue;
    const e = EX[q.src.exam]; if (!e || !PAPER_KINDS[e.kind]) continue;
    const key = q.src.exam + '|' + q.s;
    if (!m.has(key)) m.set(key, { exam: q.src.exam, s: q.s, kind: e.kind, date: e.date || '', n: 0 });
    m.get(key).n++;
  }
  return [...m.values()].sort((a, b) => (b.date + b.exam).localeCompare(a.date + a.exam) || SUBJECTS.indexOf(a.s) - SUBJECTS.indexOf(b.s));
}
const S = computeStats();

/* ---------- helpers ---------- */
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const L = (o, lg) => o == null ? '' : typeof o === 'string' ? o : (o[lg] != null ? o[lg] : o.en);
const fill = (str, v) => str.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? fmt(v[k], 'en') : m);
const fmt = (n, lg) => Number(n).toLocaleString(lg === 'ar' ? 'en-US' : 'en-US');
const lessonCtx = id => { for (const s of CUR.subjects) for (const u of s.units) for (const l of u.lessons) if (l.id === id) return l.ctx || (s.id === 'physics' ? 'phys' : s.id === 'chemistry' ? 'chem' : 'math'); return 'math'; };
const mt = (str, c) => W.MathR.renderText(str, { lang: 'en', ctx: c || 'math' });
const plain = s => String(s || '').replace(/\$([^$]+)\$/g, '$1').replace(/\\u\{([^}]*)\}/g, ' $1').replace(/\\(frac|dfrac)\{([^}]*)\}\{([^}]*)\}/g, '($2)/($3)').replace(/\\([a-zA-Z]+)/g, '$1').replace(/[{}]/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
const subjOf = id => CUR.subjects.find(s => s.id === id);
const urlOf = (slug, lg) => '/csca/guide/' + (lg === 'ar' ? '' : lg + '/') + (slug === 'index' ? '' : slug + '/');
const abs = u => SITE + u;
const app = h => '/csca/' + h;
const dateTxt = (d, lg) => { const [y, m, dd] = d.split('-'); return lg === 'zh' ? `${y}年${+m}月${+dd}日` : lg === 'ar' ? `${+dd}/${+m}/${y}` : d; };

function qHtml(q, lg) {
  const c = lessonCtx(q.l);
  const isZh = q.s === 'chinese';
  const qt = isZh ? q.q.zh : L(q.q, lg);
  const tr = isZh && lg !== 'zh' ? `<p class="meta">${mt(L(q.q, lg), 'none')}</p>` : '';
  const src = q.src && q.src.k === 'exam' && EX[q.src.exam] ? `<span class="tag">${esc(L(EX[q.src.exam].name, lg))}${q.src.n ? ' · #' + q.src.n : ''}</span>` : '';
  const opts = q.o.map((o, i) => `<li${i === q.a ? ' class="ok"' : ''}>${mt(typeof o === 'string' ? o : L(o, lg), c)}</li>`).join('');
  return `<div class="q" id="${esc(q.id)}"><p>${src}<span class="tag">${esc(L(UI.diff[(q.d || 1) - 1], lg))}</span></p>
<p${isZh ? ' lang="zh"' : ''}>${mt(qt, c)}</p>${tr}<ol type="A">${opts}</ol>
<details><summary>${esc(L(UI.answer, lg))}</summary><p><b>${esc(L(UI.correct, lg))}: ${'ABCDEFG'[q.a]}</b></p><p>${mt(L(q.e, lg), c)}</p>
<p><a href="${app('#/q/' + q.id)}">${esc(L(UI.open, lg))}</a></p></details></div>`;
}
function pick(sub, exam, from, n) {
  return B.filter(q => q.s === sub && q.src && q.src.exam === exam).sort((a, b) => a.src.n - b.src.n).slice(from, from + n);
}
function sampleFor(sub, alt) {
  const ps = paperList().filter(p => p.s === sub);
  const p = ps[alt ? Math.min(1, ps.length - 1) : 0];
  if (!p) return [];
  return pick(sub, p.exam, alt ? 10 : 0, alt ? 5 : 3);
}
function quizLd(qs, lg) {
  return qs.map(q => ({ '@type': 'Question', eduQuestionType: 'Multiple choice', text: plain(q.s === 'chinese' ? q.q.zh : L(q.q, lg)),
    acceptedAnswer: { '@type': 'Answer', text: plain(typeof q.o[q.a] === 'string' ? q.o[q.a] : L(q.o[q.a], lg)), answerExplanation: { '@type': 'Comment', text: plain(L(q.e, lg)).slice(0, 600) } },
    suggestedAnswer: q.o.map((o, i) => i === q.a ? null : { '@type': 'Answer', text: plain(typeof o === 'string' ? o : L(o, lg)) }).filter(Boolean) }));
}
const statsGrid = (items) => `<div class="stats">${items.map(([n, l]) => `<div class="stat"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('')}</div>`;
const table = (head, rows) => `<div class="tw"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const srcList = (lg, list) => `<p class="meta">${esc(L(UI.sources, lg))}: ${list.map(([u, t]) => `<a href="${esc(u)}" rel="noopener">${esc(t)}</a>`).join(' · ')}</p>`;
const OFFICIAL_SRCS = [[SRC.official, 'csca.cn'], [SRC.embassy, 'Embassy of the PRC – CSCA notice'], [SRC.syllabus, 'CSCA syllabus']];

/* ---------- page bodies ---------- */
const BODY = {};
BODY.index = lg => {
  const sc = S.subjects;
  const body = `<p class="lead">${esc(L(T('اختبار موحّد ينظّمه مجلس المنح الصيني (CSC) لقياس جاهزية الطلاب الدوليين لمرحلة البكالوريوس في الجامعات الصينية. تستخدم الجامعات نتيجته في القبول والمنح، وكل مادة تُصحَّح من 0 إلى 100.',
    'A standardised test run by the China Scholarship Council (CSC) that measures international applicants\' readiness for bachelor\'s study in China. Universities use it in admission and scholarship decisions; each subject is scored 0–100.',
    'CSCA 是国家留学基金管理委员会（CSC）组织的统一测试，考查国际学生攻读中国本科的学业准备。高校将成绩用于录取和奖学金评定，每科满分100分。'), lg))}</p>
<p class="pg-names"><span lang="en">China Scholastic Competency Assessment</span><span lang="zh-Hans">来华留学本科入学学业水平测试</span></p>
<p><a class="cta" href="/csca/">${esc(L(UI.startFree, lg))}</a></p>
<h2>${esc(L(T('المنصة بالأرقام', 'The platform in numbers', '平台数据'), lg))}</h2>
${statsGrid([[fmt(S.total, lg), L(T('سؤالًا في بنك الأسئلة', 'questions in the bank', '道题库题目'), lg)],
  [fmt(S.explained, lg), L(T('سؤالًا مع شرح مفصّل', 'questions with explanations', '道题附详细解析'), lg)],
  [fmt(S.papers, lg), L(T('نموذج امتحان واختبار تجريبي', 'past papers & mock tests', '套真题与模拟卷'), lg)],
  [fmt(S.lessons, lg), L(T('درسًا منهجيًا', 'syllabus lessons', '节大纲课程'), lg)],
  [fmt(S.simulations, lg), L(T('محاكاة وأداة تفاعلية', 'interactive simulations', '个交互实验'), lg)],
  [fmt(S.glossaryTerms, lg), L(T('مصطلحًا علميًا بثلاث لغات', 'trilingual science terms', '个三语科学术语'), lg)],
  ['3', L(T('لغات: العربية والإنجليزية والصينية', 'languages: Arabic, English, Chinese', '种语言：阿、英、中'), lg)]])}
${table([L(UI.subject, lg), L(T('أسئلة البنك', 'Bank questions', '题库题量'), lg), L(T('الوحدات', 'Units', '单元'), lg), L(T('الدروس', 'Lessons', '课程'), lg)],
  SUBJECTS.map(s => [`<a href="${urlOf(SLUG[s], lg)}">${esc(L(SUBJ[s], lg))}</a>`, fmt(sc[s].questions, lg), sc[s].units, sc[s].lessons]))}
<p class="meta">${esc(L(UI.dataUpdated, lg))}: ${dateTxt(DATA_DATE, lg)} — ${esc(L(T('الأرقام تُحسب تلقائيًا من بنك الأسئلة الفعلي في المنصة.', 'Numbers are computed automatically from the platform\'s live question bank.', '数据由平台实际题库自动统计。'), lg))}</p>
<h2>${esc(L(T('صيغة اختبار CSCA', 'CSCA exam format', 'CSCA考试形式'), lg))}</h2>
${table([L(UI.subject, lg), L(T('عدد الأسئلة', 'Questions', '题量'), lg), L(T('المدة', 'Time', '时长'), lg), L(T('لغة الاختبار', 'Test language', '考试语言'), lg), L(T('ملاحظة', 'Note', '说明'), lg)],
  C.FORMAT.map(f => [esc(L(SUBJ[f.s], lg)), f.n, f.min + ' ' + L(T('دقيقة', 'min', '分钟'), lg), esc(L(f.lang, lg)), esc(L(f.note, lg))]))}
<p>${esc(L(C.WHO, lg))}</p>
${srcList(lg, OFFICIAL_SRCS)}
<h2>${esc(L(T('أقسام الدليل', 'Guide sections', '指南目录'), lg))}</h2>
<div class="grid">${NAV.filter(k => k !== 'index').map(k => `<a class="card" href="${urlOf(k, lg)}"><b>${esc(L(NAVL[k], lg))}</b><span>${esc(fill(L(PAGES[k].desc, lg), vars(k)))}</span></a>`).join('')}</div>`;
  return { body, ld: [{ '@type': 'LearningResource', name: L(PAGES.index.h1, lg), about: { '@type': 'Thing', name: 'China Scholastic Competency Assessment (CSCA)' }, isAccessibleForFree: true, inLanguage: HREF[lg], provider: { '@id': SITE + '/#org' }, educationalUse: 'exam preparation' }] };
};

function subjectPage(sid) {
  return lg => {
    const sub = subjOf(sid), st = S.subjects[sid];
    const per = {}; for (const q of ALL) if (q.s === sid) per[q.l] = (per[q.l] || 0) + 1;
    const units = sub.units.map(u => `<h2>${esc(L(u.title, lg))}${lg !== 'zh' ? ` <span lang="zh" class="meta">${esc(u.title.zh)}</span>` : ''}</h2>` +
      u.lessons.map(l => {
        const x = LES[l.id] || {}, c = lessonCtx(l.id), ki = (L(x.ki, lg) || []).slice(0, 3);
        return `<h3 id="${esc(l.id)}">${esc(L(l.title, lg))}${lg !== 'zh' ? ` <span lang="zh" class="meta">${esc(l.title.zh)}</span>` : ''}</h3>
${x.lead ? `<p>${mt(L(x.lead, lg), c)}</p>` : ''}${ki.length ? `<ul class="ki">${ki.map(k => `<li>${mt(k, c)}</li>`).join('')}</ul>` : ''}
<p><a href="${app('#/lesson/' + l.id)}">${esc(L(UI.open, lg))}</a>${per[l.id] ? ` · <a href="${app('#/practice?s=' + sid + '&l=' + l.id + '&n=10')}">${esc(L(UI.practise, lg))} (${per[l.id]} ${esc(L(UI.questions, lg))})</a>` : ''}</p>`;
      }).join('')).join('');
    const qs = sampleFor(sid, false);
    const body = `<p class="lead">${esc(L(sub.examInfo, lg))}</p>
${statsGrid([[fmt(st.questions, lg), L(T('سؤالًا محلولًا', 'solved questions', '道解析题'), lg)], [st.units, L(T('وحدات', 'units', '个单元'), lg)], [st.lessons, L(T('درسًا', 'lessons', '节课'), lg)], [st.simulations, L(UI.sims, lg)]])}
<p><a class="cta" href="${app('#/practice?s=' + sid + '&n=20')}">${esc(L(UI.startFree, lg))}</a> <a class="cta alt" href="${urlOf('mock-exams', lg)}">${esc(L(NAVL['mock-exams'], lg))}</a></p>
${units}
<h2>${esc(L(UI.sampleQ, lg))}</h2>${qs.map(q => qHtml(q, lg)).join('')}
<p><a href="${urlOf('solved-questions', lg)}">${esc(L(NAVL['solved-questions'], lg))}</a> · <a href="${urlOf('question-bank', lg)}">${esc(L(NAVL['question-bank'], lg))}</a> · <a href="${urlOf('syllabus', lg)}">${esc(L(NAVL.syllabus, lg))}</a></p>`;
    return { body, ld: [{ '@type': 'Course', name: L(PAGES[SLUG[sid]].h1, lg), description: fill(L(PAGES[SLUG[sid]].desc, lg), vars(SLUG[sid])), provider: { '@id': SITE + '/#org' },
      inLanguage: HREF[lg], isAccessibleForFree: true, educationalLevel: 'Pre-university', teaches: sub.units.map(u => L(u.title, lg)),
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', category: 'Free' }, hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: 'PT' + Math.max(1, st.lessons) + 'H' } },
      { '@type': 'Quiz', name: L(UI.sampleQ, lg) + ' – ' + L(SUBJ[sid], lg), hasPart: quizLd(qs, lg) }] };
  };
}
SUBJECTS.forEach(s => { BODY[SLUG[s]] = subjectPage(s); });

BODY['mock-exams'] = lg => {
  const fm = Object.fromEntries(C.FORMAT.map(f => [f.s, f]));
  const rows = paperList().map(p => [esc(L(EX[p.exam].name, lg)), esc(L(UI.kind[p.kind], lg)), esc(L(SUBJ[p.s], lg)), p.n, fm[p.s].min + ' ' + L(T('دقيقة', 'min', '分钟'), lg),
    `<a href="${app('#/mock/' + p.s + '?exam=' + p.exam)}">${esc(L(T('ابدأ', 'Start', '开始'), lg))}</a>`]);
  const body = `<p class="lead">${esc(L(T('كل نموذج يُعرض بنفس مدة الاختبار الحقيقي (60 دقيقة للرياضيات والفيزياء والكيمياء، و90 دقيقة للصينية)، مع تصحيح فوري وشرح لكل سؤال وتحليل لنقاط الضعف بعد الانتهاء.', 'Every paper runs with the real exam timing (60 minutes for Mathematics, Physics and Chemistry; 90 for Chinese), with instant marking, an explanation for every question and a weak-topic analysis at the end.', '每套试卷均按真实考试计时（数理化60分钟，中文90分钟），即时评分，逐题解析，并在结束后分析薄弱知识点。'), lg))}</p>
${statsGrid([[fmt(S.papers, lg), L(T('نموذجًا', 'papers', '套试卷'), lg)], [fmt(S.paperQuestions, lg), L(T('سؤالًا من الدورات', 'session questions', '道真题'), lg)]])}
${table([L(T('الدورة', 'Session', '场次'), lg), L(T('النوع', 'Type', '类型'), lg), L(UI.subject, lg), L(T('الأسئلة', 'Questions', '题量'), lg), L(T('المدة', 'Time', '时长'), lg), ''], rows)}
<div class="note">${esc(L(T('«أسئلة مسترجعة» تعني أسئلة تذكّرها المتقدمون بعد الدورة الحقيقية، وقد أعادت المنصة صياغتها وحلّها وترجمتها؛ أما «الرسمي» فهو ما نُشر رسميًا.', '"Recalled" papers are questions remembered by candidates after the real session, re-typeset, solved and translated by the platform; "official" papers were published officially.', '“回忆卷”为考生考后回忆整理、由平台重新排版、解答并翻译的题目；“官方卷”为官方公开发布的试卷。'), lg))}</div>
<p><a class="cta" href="${app('#/mocks')}">${esc(L(T('كل الاختبارات التجريبية', 'All mock exams', '全部模拟考试'), lg))}</a></p>`;
  return { body, ld: [{ '@type': 'LearningResource', name: L(PAGES['mock-exams'].h1, lg), learningResourceType: 'Practice exam', isAccessibleForFree: true, inLanguage: HREF[lg], provider: { '@id': SITE + '/#org' } }] };
};

BODY['question-bank'] = lg => {
  const kinds = ['recalled', 'official', 'mock', 'book', 'trial'];
  const rows = SUBJECTS.map(s => {
    const qs = ALL.filter(q => q.s === s);
    return [`<a href="${urlOf(SLUG[s], lg)}">${esc(L(SUBJ[s], lg))}</a>`, fmt(qs.length, lg)].concat(kinds.map(k => fmt(qs.filter(q => kindOf(q) === k).length, lg)))
      .concat([1, 2, 3, 4].map(d => fmt(qs.filter(q => q.d === d).length, lg))).concat([`<a href="${app('#/practice?s=' + s + '&n=20')}">${esc(L(T('تدرّب', 'Practise', '练习'), lg))}</a>`]);
  });
  const topics = SUBJECTS.map(s => {
    const sub = subjOf(s), per = {}; for (const q of ALL) if (q.s === s) per[q.l] = (per[q.l] || 0) + 1;
    return `<h3>${esc(L(SUBJ[s], lg))}</h3><ul>${sub.units.flatMap(u => u.lessons).filter(l => per[l.id]).map(l => `<li><a href="${urlOf(SLUG[s], lg)}#${l.id}">${esc(L(l.title, lg))}</a> — ${per[l.id]} ${esc(L(UI.questions, lg))}</li>`).join('')}</ul>`;
  }).join('');
  const body = `<p class="lead">${esc(L(T('كل سؤال في البنك مربوط بدرس من المنهج، ومعه الإجابة الصحيحة وشرح مكتوب بالعربية والإنجليزية والصينية. يمكنك التدريب حسب المادة أو الموضوع أو الصعوبة، ومراجعة أخطائك لاحقًا.', 'Every question in the bank is linked to a syllabus lesson and comes with the correct answer and a written explanation in Arabic, English and Chinese. Practise by subject, topic or difficulty and review your mistakes later.', '题库中每道题都关联到大纲课程，并附正确答案及阿、英、中三语解析。可按科目、知识点或难度练习，并随时复盘错题。'), lg))}</p>
${statsGrid([[fmt(S.total, lg), L(T('سؤالًا', 'questions', '道题'), lg)], [fmt(S.explained, lg), L(T('مع شرح', 'with explanations', '附解析'), lg)], [fmt(S.paperQuestions, lg), L(T('من دورات سابقة ونماذج رسمية', 'from past sessions & official papers', '来自历年真题与官方卷'), lg)],
  [fmt(S.curated, lg), L(T('سؤالًا محرَّرًا يدويًا', 'hand-edited questions', '道人工编校题'), lg)], [fmt(S.generated, lg), L(T('سؤالًا تدريبيًا مولَّدًا من قوالب المنهج', 'practice questions built from syllabus templates', '道依据大纲模板生成的练习题'), lg)]])}
${table([L(UI.subject, lg), L(T('الإجمالي', 'Total', '合计'), lg)].concat(kinds.map(k => L(UI.kind[k], lg))).concat(UI.diff.map(d => L(d, lg))).concat(['']), rows)}
<h2>${esc(L(T('الأسئلة حسب الموضوع', 'Questions by topic', '按知识点分布'), lg))}</h2>${topics}
<p class="meta">${esc(L(UI.dataUpdated, lg))}: ${dateTxt(DATA_DATE, lg)}</p>`;
  return { body, ld: [{ '@type': 'LearningResource', name: L(PAGES['question-bank'].h1, lg), learningResourceType: 'Practice problems', isAccessibleForFree: true, inLanguage: HREF[lg], provider: { '@id': SITE + '/#org' } }] };
};

BODY['solved-questions'] = lg => {
  const all = [];
  const secs = SUBJECTS.map(s => { const qs = sampleFor(s, true); all.push(...qs); return `<h2>${esc(L(SUBJ[s], lg))}</h2>${qs.map(q => qHtml(q, lg)).join('')}<p><a href="${urlOf(SLUG[s], lg)}">${esc(L(PAGES[SLUG[s]].h1, lg))}</a></p>`; }).join('');
  return { body: `<p class="lead">${esc(L(T('أسئلة حقيقية من دورات CSCA السابقة. حاول حل السؤال أولًا، ثم افتح «الإجابة والشرح».', 'Real questions from past CSCA sessions. Try each one first, then open “Answer & explanation”.', '以下为CSCA历年真题。请先独立作答，再展开“答案与解析”。'), lg))}</p>${secs}`,
    ld: [{ '@type': 'Quiz', name: L(PAGES['solved-questions'].h1, lg), inLanguage: HREF[lg], isAccessibleForFree: true, provider: { '@id': SITE + '/#org' }, hasPart: quizLd(all, lg) }] };
};

BODY.syllabus = lg => {
  const body = `<p class="lead">${esc(L(T('خريطة المنهج كما تُدرَّس في أكاديمية CSCA، مرتبة حسب المنهج الرسمي للاختبار. كل درس مرتبط بشرحه وأسئلته.', 'The syllabus map as taught in the CSCA Academy, following the official exam syllabus. Every lesson links to its explanation and questions.', 'CSCA学院依照官方考试大纲编排的课程地图，每节课都链接到讲解和练习。'), lg))}</p>` +
    CUR.subjects.map(s => `<h2><a href="${urlOf(SLUG[s.id], lg)}">${esc(L(s.name, lg))}</a></h2><p>${esc(L(s.examInfo, lg))}</p><ol>${s.units.map(u => `<li><b>${esc(L(u.title, lg))}</b>${lg !== 'zh' ? ` <span lang="zh">${esc(u.title.zh)}</span>` : ''}<ul>${u.lessons.map(l => `<li><a href="${urlOf(SLUG[s.id], lg)}#${l.id}">${esc(L(l.title, lg))}</a>${lg !== 'zh' ? ` · <span lang="zh">${esc(l.title.zh)}</span>` : ''}</li>`).join('')}</ul></li>`).join('')}</ol>`).join('') +
    srcList(lg, [[SRC.syllabus, 'CSCA syllabus (csca.cn)']]);
  return { body, ld: [] };
};

BODY.glossary = lg => {
  const WB = W.WORDBANK, names = { math: SUBJ.math, physics: SUBJ.physics, chemistry: SUBJ.chemistry, exam: T('مصطلحات الاختبار', 'Exam vocabulary', '考试用语') };
  const cols = lg === 'zh' ? [2, 3, 1, 0] : lg === 'en' ? [1, 2, 3, 0] : [0, 1, 2, 3];
  const head = cols.map(i => [L(T('العربية', 'Arabic', '阿拉伯语'), lg), L(T('الإنجليزية', 'English', '英语'), lg), L(T('الصينية', 'Chinese', '中文'), lg), L(UI.pinyin, lg)][i]);
  const terms = [];
  const body = `<p class="lead">${esc(L(T('اختبار CSCA يُقدَّم بالصينية أو الإنجليزية فقط، لذلك جمعنا المصطلحات العلمية الأساسية بالعربية والإنجليزية والصينية مع النطق.', 'The CSCA is offered only in Chinese or English, so we collected the core science terms in Arabic, English and Chinese with pinyin.', 'CSCA仅提供中文或英文试卷，因此我们整理了核心科学术语的阿、英、中对照及拼音。'), lg))}</p>` +
    Object.keys(WB).map(k => `<h2>${esc(L(names[k] || T(k, k, k), lg))} (${WB[k].length})</h2>` + table(head, WB[k].map(r => { terms.push(r); return cols.map(i => i === 2 ? `<span lang="zh">${esc(r[i])}</span>` : esc(r[i])); }))).join('');
  return { body, ld: [{ '@type': 'DefinedTermSet', name: L(PAGES.glossary.h1, lg), inLanguage: ['ar', 'en', 'zh-Hans'], hasDefinedTerm: terms.map(r => ({ '@type': 'DefinedTerm', name: lg === 'zh' ? r[2] : lg === 'en' ? r[1] : r[0], alternateName: [r[0], r[1], r[2]].filter((x, i) => i !== (lg === 'zh' ? 2 : lg === 'en' ? 1 : 0)), description: r[3] })) }] };
};

BODY.faq = lg => ({
  body: C.FAQ.map(([q, a]) => `<h2>${esc(L(q, lg))}</h2><p>${esc(L(a, lg))}</p>`).join('') + srcList(lg, OFFICIAL_SRCS.concat([[SRC.dates, 'cas.moe (2026–27 dates)']])),
  ld: [{ '@type': 'FAQPage', mainEntity: C.FAQ.map(([q, a]) => ({ '@type': 'Question', name: L(q, lg), acceptedAnswer: { '@type': 'Answer', text: L(a, lg) } })) }]
});

BODY['study-plan'] = lg => {
  const queues = SUBJECTS.map(s => subjOf(s).units.map(u => ({ s, u })));
  const seq = []; for (let i = 0; queues.some(q => q.length); i++) for (const q of queues) if (q.length) seq.push(q.shift());
  const weeks = 10, per = Math.ceil(seq.length / weeks), rows = [];
  for (let w = 0; w < weeks; w++) {
    const items = seq.slice(w * per, (w + 1) * per); if (!items.length) break;
    const nl = items.reduce((a, x) => a + x.u.lessons.length, 0);
    rows.push([w + 1, items.map(x => `<a href="${urlOf(SLUG[x.s], lg)}#${x.u.lessons[0].id}">${esc(L(SUBJ[x.s], lg))}: ${esc(L(x.u.title, lg))}</a>`).join('<br>'),
      esc(L(T(`${nl} دروس + 15–20 سؤالًا لكل درس + مراجعة الأخطاء`, `${nl} lessons + 15–20 questions per lesson + mistake review`, `${nl}节课 + 每课15–20题 + 错题复盘`), lg)) + (w >= 8 ? '<br>' + esc(L(T('اختبار تجريبي كامل لكل مادة', 'one full mock exam per subject', '每科一次完整模考'), lg)) : '')]);
  }
  rows.push(['11–12', esc(L(PLAN_FINAL_FOCUS, lg)), esc(L(C.PLAN.final, lg))]);
  return { body: `<p class="lead">${esc(L(C.PLAN.intro, lg))}</p><ul>${C.PLAN.rules.map(r => `<li>${esc(L(r, lg))}</li>`).join('')}</ul>
${table([L(UI.week, lg), L(UI.focus, lg), L(UI.tasks, lg)], rows)}
<p><a class="cta" href="/csca/">${esc(L(UI.startFree, lg))}</a> <a class="cta alt" href="${urlOf('mock-exams', lg)}">${esc(L(NAVL['mock-exams'], lg))}</a></p>`, ld: [] };
};
const PLAN_FINAL_FOCUS = T('المراجعة النهائية', 'Final review', '总复习');

BODY.registration = lg => ({
  body: `<p class="lead">${esc(L(T('التسجيل في اختبار CSCA يتم فقط عبر الموقع الرسمي www.csca.cn. هذه الخطوات ملخّصة من الإعلانات الرسمية.', 'CSCA registration is only on the official site www.csca.cn. These steps summarise the official notices.', 'CSCA报名仅通过官网 www.csca.cn。以下步骤根据官方通知整理。'), lg))}</p>
<ol>${C.REG_STEPS.map(s => `<li>${esc(L(s, lg))}</li>`).join('')}</ol>
<h2>${esc(L(T('الرسوم والمواعيد والنتائج', 'Fees, dates and results', '费用、日期与成绩'), lg))}</h2>
${[5, 6, 8].map(i => `<h3>${esc(L(C.FAQ[i][0], lg))}</h3><p>${esc(L(C.FAQ[i][1], lg))}</p>`).join('')}
<p><a class="cta" href="${SRC.official}" rel="noopener">csca.cn</a></p>${srcList(lg, OFFICIAL_SRCS.concat([[SRC.dates, 'cas.moe (2026–27 dates)']]))}`,
  ld: []
});

BODY.universities = lg => ({
  body: `<p class="lead">${esc(L(C.UNIS.use, lg))}</p>
${table([L(T('مسار التقديم', 'Application route', '申请途径'), lg), L(T('المواد المطلوبة عادة', 'Usually required subjects', '通常要求科目'), lg)], C.UNIS.routes.map(r => [esc(L(r[0], lg)), esc(L(r[1], lg))]))}
<p>${esc(L(C.WHO, lg))}</p>
<p>${esc(L(C.UNIS.tips, lg))}</p>
<p><a class="cta" href="/explore/">${esc(L(T('دليل الجامعات والمنح', 'University & scholarship explorer', '院校与奖学金探索'), lg))}</a> <a class="cta alt" href="/scholarships/china-comprehensive.html">${esc(L(T('دليل المنح الصينية', 'Chinese scholarships guide', '中国奖学金指南'), lg))}</a></p>
${srcList(lg, OFFICIAL_SRCS.concat([[SRC.dates, 'cas.moe']]))}`,
  ld: []
});

BODY['common-mistakes'] = lg => {
  const secs = CUR.subjects.map(sub => {
    const items = sub.units.flatMap(u => u.lessons).filter(l => LES[l.id] && (LES[l.id].trap || LES[l.id].tip));
    if (!items.length) return '';
    return `<h2>${esc(L(sub.name, lg))}</h2>` + items.map(l => {
      const x = LES[l.id], c = lessonCtx(l.id);
      return `<h3><a href="${urlOf(SLUG[sub.id], lg)}#${l.id}">${esc(L(l.title, lg))}</a></h3><ul>${x.trap ? `<li><b>${esc(L(T('الخطأ الشائع', 'Common mistake', '易错点'), lg))}:</b> ${mt(L(x.trap, lg), c)}</li>` : ''}${x.tip ? `<li><b>${esc(L(T('النصيحة', 'Tip', '提示'), lg))}:</b> ${mt(L(x.tip, lg), c)}</li>` : ''}</ul>`;
    }).join('');
  }).join('');
  const gen = [T('اقرأ وحدة الإجابة المطلوبة قبل الحساب، وانتبه للتحويل بين الوحدات.', 'Read the unit the answer asks for before calculating, and watch unit conversions.', '计算前先看清所求单位，注意单位换算。'),
    T('لا تقضِ أكثر من دقيقتين على سؤال واحد في المحاولة الأولى؛ علّمه وارجع إليه.', 'Do not spend more than two minutes on one question on the first pass; flag it and come back.', '第一遍每题不超过两分钟，标记后再回头做。'),
    T('أسئلة «أيها صحيح/غير صحيح» تحتاج قراءة كل الخيارات، لا التوقف عند أول خيار مناسب.', '"Which is true / not true" questions need every option checked, not just the first that looks right.', '“下列说法正确/错误的是”需逐项判断，不要选到第一个看似正确的就停。'),
    T('تدرّب على المصطلحات بالإنجليزية أو الصينية؛ كثير من الأخطاء سببها سوء فهم صياغة السؤال لا الفكرة.', 'Practise the terms in English or Chinese; many mistakes come from misreading the wording, not the concept.', '熟悉中英文术语，很多失分源于读错题意而不是不会。')];
  return { body: `<p class="lead">${esc(L(T('هذه الأخطاء مأخوذة من ملاحظات «الفخ الشائع» و«النصيحة» في كل درس بأكاديمية CSCA، وهي أكثر ما يُفقد الطلاب الدرجات.', 'These come from the "common trap" and "tip" notes in every CSCA Academy lesson: the places students lose marks most often.', '以下内容来自CSCA学院每节课的“易错点”和“提示”，是考生最常失分的地方。'), lg))}</p>
<h2>${esc(L(T('أخطاء عامة في إدارة الاختبار', 'General test-taking mistakes', '通用答题失误'), lg))}</h2><ul>${gen.map(g => `<li>${esc(L(g, lg))}</li>`).join('')}</ul>${secs}`, ld: [] };
};

BODY['free-practice'] = lg => {
  const all = [];
  const secs = SUBJECTS.map(s => {
    const ps = paperList().filter(p => p.s === s), p = ps[Math.min(2, ps.length - 1)];
    const qs = p ? pick(s, p.exam, 20, 10) : []; all.push(...qs);
    if (!qs.length) return '';
    const c0 = q => lessonCtx(q.l);
    return `<h2>${esc(L(SUBJ[s], lg))} — ${esc(L(EX[p.exam].name, lg))}</h2><ol>${qs.map(q => `<li class="q"${q.s === 'chinese' ? ' lang="zh"' : ''}>${mt(q.s === 'chinese' ? q.q.zh : L(q.q, lg), c0(q))}<ol type="A">${q.o.map(o => `<li>${mt(typeof o === 'string' ? o : L(o, lg), c0(q))}</li>`).join('')}</ol></li>`).join('')}</ol>
<details><summary>${esc(L(T('مفتاح الإجابات', 'Answer key', '答案'), lg))}</summary><p>${qs.map((q, i) => `${i + 1}-${'ABCDEFG'[q.a]}`).join(' · ')}</p><p><a href="${app('#/practice?s=' + s + '&n=10')}">${esc(L(T('الشرح الكامل لكل سؤال في الأكاديمية', 'Full explanations in the Academy', '在学院查看完整解析'), lg))}</a></p></details>`;
  }).join('');
  return { body: `<p class="lead">${esc(L(T('حلّ كل ورقة خلال 12 دقيقة تقريبًا (نفس سرعة الاختبار الحقيقي: 48 سؤالًا في 60 دقيقة)، ثم افتح مفتاح الإجابات. يمكنك طباعة الصفحة.', 'Solve each set in about 12 minutes (the real pace: 48 questions in 60 minutes), then open the answer key. You can print this page.', '每套约12分钟完成（与真实考试节奏一致：60分钟48题），然后查看答案。本页可直接打印。'), lg))}</p>${secs}`,
    ld: [{ '@type': 'Quiz', name: L(PAGES['free-practice'].h1, lg), inLanguage: HREF[lg], isAccessibleForFree: true, provider: { '@id': SITE + '/#org' }, hasPart: quizLd(all, lg) }] };
};

BODY['about-platform'] = lg => {
  const F = [
    [T('دروس منهجية', 'Syllabus lessons', '大纲课程'), T(`${S.lessons} درسًا في ${S.units} وحدة، لكل درس: فكرة رئيسية، أهم الأفكار، أمثلة محلولة، نصيحة، وخطأ شائع.`, `${S.lessons} lessons in ${S.units} units; each has a summary, key ideas, worked examples, a tip and a common trap.`, `${S.units}个单元${S.lessons}节课，每课含概要、要点、例题、提示和易错点。`)],
    [T('بنك أسئلة مشروح', 'Explained question bank', '带解析题库'), T(`${fmt(S.total)} سؤالًا، كلها مع الإجابة والشرح، منها ${fmt(S.paperQuestions)} من دورات سابقة ونماذج رسمية.`, `${fmt(S.total)} questions, all with answers and explanations; ${fmt(S.paperQuestions)} from past sessions and official papers.`, `${fmt(S.total)}道题全部附答案与解析，其中${fmt(S.paperQuestions)}道来自历年真题与官方试卷。`)],
    [T('اختبارات تجريبية بتوقيت حقيقي', 'Timed mock exams', '真实计时模考'), T(`${S.papers} نموذجًا بنفس مدة الاختبار، مع تصحيح فوري وتحليل لنقاط الضعف.`, `${S.papers} papers with real timing, instant marking and weak-topic analysis.`, `${S.papers}套试卷，真实计时、即时评分并分析薄弱点。`)],
    [T('محاكاة تفاعلية', 'Interactive simulations', '交互实验'), T(`${S.simulations} محاكاة وأداة رسم للفيزياء والرياضيات والكيمياء.`, `${S.simulations} simulations and graphing tools for physics, mathematics and chemistry.`, `${S.simulations}个物理、数学、化学交互实验与作图工具。`)],
    [T('مساعد دراسة ذكي', 'AI study assistant', 'AI学习助手'), T('مساعد سريع يجيب من محتوى المنصة، ونموذج ذكاء اصطناعي مفتوح (Qwen2.5) اختياري يعمل داخل المتصفح على جهازك، فلا تُرسل أسئلتك إلى أي خادم.', 'A quick assistant that answers from the platform\'s content, plus an optional open AI model (Qwen2.5) that runs inside your browser, so your questions are not sent to any server.', '快速助手基于平台内容作答；另可选用在浏览器本地运行的开源AI模型（Qwen2.5），问题不会发送到任何服务器。')],
    [T('اختبار تحديد مستوى وشهادات', 'Placement test and certificates', '分级测试与证书'), T('اختبار تحديد مستوى، واختبار شهادة من 15 سؤالًا لكل مادة، وشهادة ثلاثية اللغة قابلة للتحقق برقمها.', 'A placement test, a 15-question certificate test per subject, and a trilingual certificate verifiable by its number.', '分级测试、每科15题的证书测试，以及可凭编号核验的三语证书。')],
    [T('معجم ومصطلحات', 'Glossary and vocabulary', '术语与词汇'), T(`${S.glossaryTerms} مصطلحًا علميًا بالعربية والإنجليزية والصينية مع النطق.`, `${S.glossaryTerms} science terms in Arabic, English and Chinese with pinyin.`, `${S.glossaryTerms}个三语科学术语，附拼音。`)],
    [T('مراجعة ليلة الاختبار وقائمة الأخطاء', 'Night-before review and mistake list', '考前复习与错题本'), T('مراجعة مركزة قبل الاختبار، وقائمة بأخطائك لإعادة التدريب عليها.', 'A focused review before the test and a list of your mistakes to practise again.', '考前重点复习，以及可反复练习的错题本。')],
    [T('ثلاث لغات', 'Three languages', '三种语言'), T('الواجهة والشرح بالعربية والإنجليزية والصينية، مع ترميز رياضي عربي من اليمين لليسار عند الحاجة.', 'Interface and explanations in Arabic, English and Chinese, with right-to-left Arabic maths notation when needed.', '界面与解析支持阿、英、中三语，并可选阿拉伯语从右至左数学记法。')]
  ];
  return { body: `<p class="lead">${esc(L(T('كل الأرقام في هذه الصفحة تُحسب تلقائيًا من محتوى المنصة الفعلي عند كل تحديث، ولا تُكتب يدويًا. الاستخدام مجاني.', 'Every number on this page is computed automatically from the platform\'s actual content at each update, not typed by hand. Use is free.', '本页所有数字均在每次更新时根据平台实际内容自动统计，而非手工填写。平台免费使用。'), lg))}</p>
${table([L(T('الميزة', 'Feature', '功能'), lg), L(T('التفاصيل', 'Details', '说明'), lg)], F.map(f => [`<b>${esc(L(f[0], lg))}</b>`, esc(L(f[1], lg))]))}
<h2>${esc(L(T('الأسئلة حسب المادة', 'Questions by subject', '各科题量'), lg))}</h2>
${table([L(UI.subject, lg), L(UI.count, lg)], SUBJECTS.map(s => [esc(L(SUBJ[s], lg)), fmt(S.bySubject[s] || 0)]))}
<p class="meta">${esc(L(UI.dataUpdated, lg))}: ${dateTxt(DATA_DATE, lg)} · <a href="/csca/guide/stats.json">stats.json</a></p>
<h2>${esc(L(T('من نحن', 'Who we are', '关于我们'), lg))}</h2>
<p>${esc(L(T('مؤسسة الشرق الأوسط التعليمية منصة تعليمية مستقلة أسسها ' + ORG.founder.ar + ' لمساعدة الطلاب العرب والدوليين على الدراسة في الصين وغيرها: التحضير لاختبار CSCA، وأدلة المنح، وأدوات التقديم.', 'Middle East Educational Platform is an independent educational platform founded by ' + ORG.founder.en + ' to help Arab and international students study in China and beyond: CSCA preparation, scholarship guides and application tools.', '中东教育平台是由 ' + ORG.founder.en + ' 创办的独立教育平台，帮助阿拉伯及国际学生赴华等地留学：CSCA备考、奖学金指南与申请工具。'), lg))}</p>
<p><a href="/opportunities/about.html">${esc(L(UI.about, lg))}</a> · <a href="/founder/${lg === 'ar' ? '' : lg + '/'}">${esc(L(UI.founder, lg))}: ${esc(L(ORG.founder, lg))}</a> · <a href="/privacy.html">${esc(L(UI.privacy, lg))}</a> · <a href="/terms.html">${esc(L(UI.terms, lg))}</a> · <a href="/credits/">${esc(L(UI.credits, lg))}</a></p>`,
    ld: [{ '@type': 'AboutPage', name: L(PAGES['about-platform'].h1, lg), about: { '@id': SITE + '/#org' } }] };
};

function vars(k) {
  const sid = Object.keys(SLUG).find(s => SLUG[s] === k);
  const st = sid ? S.subjects[sid] : {};
  const nTrap = Object.values(LES).filter(x => x.trap).length;
  return { n: nTrap, sims: S.simulations, total: S.total, papers: S.papers, terms: S.glossaryTerms, units: sid ? st.units : S.units, lessons: sid ? st.lessons : S.lessons, q: sid ? st.questions : S.total };
}

/* ---------- layout ---------- */
function orgLd() {
  return { '@type': ['Organization', 'EducationalOrganization'], '@id': SITE + '/#org', name: ORG.name.en, alternateName: [ORG.name.ar, 'منصة الشرق الأوسط التعليمية', ORG.name.zh, ORG.short],
    url: SITE + '/', logo: SITE + '/assets/brand/seal-480.png', founder: { '@type': 'Person', name: ORG.founder.en, alternateName: ORG.founder.ar, url: SITE + '/founder/' }, sameAs: ORG.sameAs };
}
function page(slug, lg) {
  const p = PAGES[slug], v = vars(slug), { body, ld } = BODY[slug](lg);
  const title = fill(L(p.title, lg), v), desc = fill(L(p.desc, lg), v), url = urlOf(slug, lg);
  const crumbs = [[L(UI.home, lg), lg === 'ar' ? '/' : '/' + lg + '/'], [L(UI.guide, lg), urlOf('index', lg)]].concat(slug === 'index' ? [] : [[L(NAVL[slug], lg), url]]);
  const graph = [orgLd(), { '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: ORG.name.en, alternateName: ORG.name.ar, publisher: { '@id': SITE + '/#org' }, inLanguage: ['ar', 'en', 'zh-Hans'] },
    { '@type': 'WebPage', '@id': abs(url), url: abs(url), name: title, description: desc, inLanguage: HREF[lg], isPartOf: { '@id': SITE + '/#site' }, publisher: { '@id': SITE + '/#org' }, dateModified: MODIFIED },
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: abs(c[1]) })) }].concat(ld);
  const alt = LANGS.map(l => `<link rel="alternate" hreflang="${HREF[l]}" href="${abs(urlOf(slug, l))}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${abs(urlOf(slug, 'ar'))}">`;
  // الفقرة الافتتاحية (وأسماء الاختبار وزر البدء إن وُجدا) تنتقل إلى البانر، والباقي يُقسم إلى بطاقات
  const m = body.match(/^\s*(<p class="lead">[\s\S]*?<\/p>)(\s*<p class="pg-names">[\s\S]*?<\/p>)?(\s*<p>(?:\s*<a class="cta[^"]*" href="[^"]*">[^<]*<\/a>)+\s*<\/p>)?/);
  const heroLead = m ? m[1] + (m[2] || '') : '', heroCta = m && m[3] ? m[3].replace(/^\s*<p>/, '<div class="pg-actions">').replace(/<\/p>\s*$/, '</div>') : '';
  const rest = m ? body.slice(m[0].length) : body;
  return `<!doctype html>
<html lang="${HREF[lg]}" dir="${DIR[lg]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)} | ${esc(L(ORG.name, lg))}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${abs(url)}">
${alt}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(L(ORG.name, lg))}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${abs(url)}">
<meta property="og:image" content="${SITE}/assets/brand/og-cover-2.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(OG_ALT[lg] || OG_ALT.ar)}">
<meta property="og:locale" content="${LOCALE[lg]}">
${LANGS.filter(l => l !== lg).map(l => `<meta property="og:locale:alternate" content="${LOCALE[l]}">`).join('\n')}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="theme-color" content="#0B1F3A">
${SHELL.head(lg)}
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>
</head>
<body class="pg">
${SHELL.top(lg, 'csca')}
<main class="pg-main">
<section class="pg-hero">
<p class="crumbs">${crumbs.map((c, i) => i === crumbs.length - 1 ? esc(c[0]) : `<a href="${c[1]}">${esc(c[0])}</a>`).join(' › ')}</p>
<nav class="pg-langs" aria-label="Language">${LANGS.map(l => `<a href="${urlOf(slug, l)}" hreflang="${HREF[l]}" lang="${HREF[l]}"${l === lg ? ' aria-current="page"' : ''}>${esc(UI.langName[l])}</a>`).join('')}</nav>
<h1>${esc(L(p.h1, lg))}</h1>
${heroLead}
<p class="meta">${esc(L(UI.updated, lg))}: <time datetime="${MODIFIED}">${dateTxt(MODIFIED, lg)}</time> · ${esc(L(T('إعداد فريق', 'By the team of', '编写：'), lg))} <a href="/opportunities/about">${esc(L(ORG.name, lg))}</a></p>
${heroCta}
</section>
<nav class="pg-tabs" aria-label="${esc(L(UI.guide, lg))}">${NAV.map(k => `<a href="${urlOf(k, lg)}"${k === slug ? ' aria-current="page"' : ''}>${esc(L(NAVL[k], lg))}</a>`).join('')}</nav>
${SHELL.cards(rest)}
<p class="note">${esc(L(UI.disclaimer, lg))}</p>
</main>
${SHELL.foot(lg, `<a href="/csca/">${esc(L(T('أكاديمية CSCA', 'CSCA Academy', 'CSCA学院'), lg))}</a>${lg === 'ar' ? ' · <a href="/articles/">مقالات المنح واختبار CSCA</a>' : ''}`)}
</body>
</html>
`;
}

/* ---------- legacy public pages: head block ---------- */
const EXCLUDE = /^(en|zh)\/index\.html$|^(404|offline)\.html$|(^|\/)(admin|verify)\.html$|^opportunities\/account\.html$|^templates\/|^csca\/guide\/|^articles\/|^tools\/|^founder\//;
function publicPages() {
  const files = cp.execSync("git ls-files '*.html'", { cwd: ROOT }).toString().trim().split('\n');
  return files.filter(f => !EXCLUDE.test(f)).filter(f => {
    const h = fs.readFileSync(path.join(ROOT, f), 'utf8');
    return !/http-equiv="refresh"/i.test(h) && !/name="robots" content="noindex/i.test(h);
  });
}
const pretty = f => '/' + f.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
function headBlock(f, h) {
  const url = SITE + pretty(f);
  const title = ((h.match(/<title>([^<]*)<\/title>/) || [])[1] || ORG.name.ar).trim();
  const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const lang = (h.match(/<html[^>]*lang="([a-z]+)/) || [])[1] || 'ar';
  const out = [`<link rel="canonical" href="${url}">`, '<meta property="og:type" content="website">', `<meta property="og:site_name" content="${esc(ORG.name.ar)}">`,
    `<meta property="og:title" content="${title}">`, desc && `<meta property="og:description" content="${desc}">`, `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${SITE}/assets/brand/og-cover-2.jpg">`, '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', `<meta property="og:image:alt" content="${esc(OG_ALT[lang] || OG_ALT.ar)}">`, `<meta property="og:locale" content="${LOCALE[lang] || 'ar_AR'}">`, '<meta name="twitter:card" content="summary_large_image">'].filter(Boolean);
  if (f === 'index.html') {
    out.push(`<link rel="alternate" hreflang="ar" href="${SITE}/">`, `<link rel="alternate" hreflang="en" href="${SITE}/en/">`, `<link rel="alternate" hreflang="zh-Hans" href="${SITE}/zh/">`, `<link rel="alternate" hreflang="x-default" href="${SITE}/">`);
    out.push(`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [orgLd(),
      { '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: ORG.name.en, alternateName: [ORG.name.ar, 'منصة الشرق الأوسط التعليمية'], publisher: { '@id': SITE + '/#org' }, inLanguage: ['ar', 'en', 'zh-Hans'] }] }).replace(/</g, '\\u003c')}</script>`);
  }
  if (f !== 'index.html') out.push(`<script type="application/ld+json">${JSON.stringify(pageLd(f, h, url, title, desc, lang)).replace(/</g, '\\u003c')}</script>`);
  return '<!--seo:start-->\n' + out.join('\n') + '\n<!--seo:end-->';
}
/* WebPage + BreadcrumbList for every public page; FAQPage when the page is a Q&A guide (<details><summary>) */
const SECTIONS = { opportunities: 'الفرص والمنح', scholarships: 'أدلة المنح', majors: 'دليل التخصصات', academy: 'الأكاديمية', explore: 'استكشف', stories: 'قصص النجاح', csca: 'أكاديمية CSCA', 'exchange-exam': 'امتحان التبادل الثقافي', 'study-timer': 'مؤقت المذاكرة' };
const strip = s => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
function pageLd(f, h, url, title, desc, lang) {
  const name = strip((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || title.split(' | ')[0]);
  const dir = f.includes('/') ? f.split('/')[0] : '';
  const crumbs = [{ n: lang === 'en' ? 'Home' : 'الرئيسية', u: SITE + '/' }];
  if (dir && SECTIONS[dir] && !/(^|\/)index\.html$/.test(f)) crumbs.push({ n: SECTIONS[dir], u: SITE + '/' + dir + '/' });
  crumbs.push({ n: name, u: url });
  const graph = [
    { '@type': 'WebPage', '@id': url + '#page', url, name, description: desc || undefined, inLanguage: lang, isPartOf: { '@id': SITE + '/#site' }, publisher: { '@id': SITE + '/#org' }, breadcrumb: { '@id': url + '#bc' } },
    { '@type': 'BreadcrumbList', '@id': url + '#bc', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.n, item: c.u })) }
  ];
  const qa = [...h.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map(m => [strip(m[1]), strip(m[2])]).filter(([q, a]) => q && a);
  if (qa.length >= 2) graph.push({ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  return { '@context': 'https://schema.org', '@graph': graph };
}
function patchHeads(pages) {
  let n = 0;
  for (const f of pages) {
    const p = path.join(ROOT, f); const h = fs.readFileSync(p, 'utf8');
    const blk = headBlock(f, h);
    let nh = /<!--seo:start-->[\s\S]*?<!--seo:end-->/.test(h) ? h.replace(/<!--seo:start-->[\s\S]*?<!--seo:end-->/, blk) : h.replace(/<\/head>/i, blk + '\n</head>');
    if (nh !== h) { write(p, nh); n++; }
  }
  return n;
}

/* ---------- sitemap / llms ---------- */
function sitemap(pages) {
  const guide = NAV.flatMap(slug => LANGS.map(lg => `<url><loc>${abs(urlOf(slug, lg))}</loc><lastmod>${MODIFIED}</lastmod>${LANGS.map(l => `<xhtml:link rel="alternate" hreflang="${HREF[l]}" href="${abs(urlOf(slug, l))}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${abs(urlOf(slug, 'ar'))}"/></url>`));
  const homeAlt = ['/', '/en/', '/zh/'].map((u, i) => `<xhtml:link rel="alternate" hreflang="${['ar', 'en', 'zh-Hans'][i]}" href="${SITE + u}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>`;
  const legacy = pages.map(f => f === 'index.html' ? `<url><loc>${SITE}/</loc>${homeAlt}</url>` : `<url><loc>${SITE + pretty(f)}</loc></url>`)
    .concat(FOUNDER_PAGE.urls.map(u => `<url><loc>${SITE + u}</loc></url>`), ['/en/', '/zh/'].map(u => `<url><loc>${SITE + u}</loc>${homeAlt}</url>`));
  const arts = ARTS.urls.map(a => `<url><loc>${SITE + a.loc}</loc><lastmod>${a.lastmod}</lastmod></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${legacy.concat(arts, guide).join('\n')}\n</urlset>\n`;
}
function llms() {
  const en = k => abs(urlOf(k, 'en')), ar = k => abs(urlOf(k, 'ar')), zh = k => abs(urlOf(k, 'zh'));
  return `# Middle East Educational Platform (MEEP) — مؤسسة الشرق الأوسط التعليمية

> Free trilingual (Arabic, English, Chinese) preparation for the CSCA (China Scholastic Competency Assessment, 来华留学本科入学学业水平测试) — the admission test for international undergraduate applicants to Chinese universities — plus guides to scholarships and study abroad. Independent platform; not affiliated with the CSCA organizer (China Scholarship Council).

Live numbers (computed from the platform's question bank, updated ${DATA_DATE}): ${S.total} questions with explanations (Mathematics ${S.bySubject.math}, Physics ${S.bySubject.physics}, Chemistry ${S.bySubject.chemistry}, Professional Chinese ${S.bySubject.chinese}), ${S.papers} past-session and official mock papers, ${S.lessons} syllabus lessons in ${S.units} units, ${S.simulations} interactive simulations, ${S.glossaryTerms} trilingual science terms. Machine-readable: ${SITE}/csca/guide/stats.json

## CSCA guide (English)
${NAV.map(k => `- [${L(PAGES[k].h1, 'en')}](${en(k)}): ${fill(L(PAGES[k].desc, 'en'), vars(k))}`).join('\n')}

## دليل CSCA (العربية)
${NAV.map(k => `- [${L(PAGES[k].h1, 'ar')}](${ar(k)})`).join('\n')}

## CSCA指南（中文）
${NAV.map(k => `- [${L(PAGES[k].h1, 'zh')}](${zh(k)})`).join('\n')}

## Interactive app
- [CSCA Academy](${SITE}/csca/): lessons, question bank practice, timed mock exams, simulations (requires JavaScript)

## Articles (Arabic): scholarships 2027-2028 and CSCA
${ARTS.list.map(a => `- [${a.h1}](${SITE + a.loc}): ${a.desc}`).join('\n')}

## Scholarships and study abroad
- [Articles index](${SITE}/articles/)
- [Home](${SITE}/): platform overview
- [Scholarships library](${SITE}/scholarships/)
- [Study opportunities](${SITE}/opportunities/)
- [Universities explorer](${SITE}/explore/)

## About and policies
- [About](${SITE}/opportunities/about.html) · [Founder: ${ORG.founder.en} (${ORG.founder.ar})](${SITE}/founder/) · [Privacy](${SITE}/privacy.html) · [Terms](${SITE}/terms.html)
- Official channels: Telegram ${ORG.sameAs[0]} · WhatsApp ${ORG.sameAs[1]}

## Exam facts sources
- Official site: ${SRC.official} · Syllabus: ${SRC.syllabus} · Embassy notice: ${SRC.embassy}
`;
}

/* ---------- write ---------- */
let changed = [];
function write(p, s) {
  const old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
  if (old === s) return;
  changed.push(path.relative(ROOT, p));
  if (!CHECK) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); }
}
const statsOut = JSON.stringify(Object.assign({ source: 'csca/data — unique approved questions of the CSCA Academy bank, without repeated copies' }, S), null, 2) + '\n';
if (CHECK) {
  const p = path.join(ROOT, 'csca/guide/stats.json');
  const old = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : {};
  const strip = o => JSON.stringify(Object.assign({}, o, { dataUpdated: 0 }));
  if (strip(old) !== strip(JSON.parse(statsOut))) { console.error('csca/guide/stats.json is out of date: run node tools/seo/build.js'); process.exit(1); }
  console.log('SEO stats up to date:', S.total, 'questions'); process.exit(0);
}
write(path.join(ROOT, 'csca/guide/stats.json'), statsOut);
for (const slug of NAV) for (const lg of LANGS) write(path.join(ROOT, urlOf(slug, lg).slice(1), 'index.html'), page(slug, lg));
require('./home').run(write);
const FOUNDER_PAGE = require('./founder'); FOUNDER_PAGE.run(write);
const ARTS = require('./articles').run(write);
const pre = require('./prerender').run(write);
const pubs = publicPages();
const nHeads = patchHeads(pubs);
write(path.join(ROOT, 'sitemap.xml'), sitemap(pubs));
write(path.join(ROOT, 'llms.txt'), llms());
console.log(`articles: ${ARTS.list.length}; prerendered: ${pre.pages} JS-only pages; stats: ${S.total} questions, ${S.papers} papers, ${S.lessons} lessons; ${NAV.length * LANGS.length} guide pages; ${pubs.length} public pages (${nHeads} heads patched); ${changed.length} files written`);
if (process.env.SEO_DEBUG) console.log(changed.join('\n'));
