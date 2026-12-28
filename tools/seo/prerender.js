'use strict';
/* نسخة نصية ثابتة للصفحات التي تُبنى بالجافاسكربت فقط (الفرص، التخصصات، الاستكشاف، الأكاديمية، القصص، تطبيق CSCA...).
   محركات البحث بالذكاء الاصطناعي ومعاينات الروابط لا تشغّل الجافاسكربت، فكانت ترى هذه الصفحات فارغة.
   تُكتب بعد <body> مباشرة بين <!--pre:start--> و<!--pre:end-->، من نفس ملفات البيانات التي تعرضها الصفحة.
   عند تشغيل الجافاسكربت تُخفى فورًا (html.mep-js) ثم يستبدلها التطبيق بالواجهة الكاملة، فلا تظهر للزائر.
   تُحدَّث تلقائيًا مع: node tools/seo/build.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '../..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const L = x => x == null ? '' : typeof x === 'string' ? x : typeof x === 'number' ? String(x) : x.ar != null ? (Array.isArray(x.ar) ? x.ar.join('، ') : x.ar) : '';
const items = x => Array.isArray(x) ? x.map(L).filter(Boolean) : x && Array.isArray(x.ar) ? x.ar : L(x) ? [L(x)] : [];
const ul = a => a.length ? '<ul>' + a.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '';
const link = (href, t) => `<a href="${esc(href)}"${/^https?:/.test(href) ? ' rel="noopener"' : ''}>${esc(t)}</a>`;
const fmtN = n => Number(n).toLocaleString('en-US');

function load(files) {
  const w = {}; const c = { window: w, self: w, document: {}, navigator: {}, location: {}, console };
  vm.createContext(c);
  for (const f of files) vm.runInContext(rd(f), c, { filename: f });
  return w;
}

const NAV = [['/', 'الرئيسية'], ['/opportunities/', 'الفرص والمنح'], ['/opportunities/bachelor', 'منح البكالوريوس'], ['/opportunities/graduate', 'منح الماجستير والدكتوراه'],
  ['/csca/', 'أكاديمية CSCA'], ['/csca/guide/', 'دليل اختبار CSCA'], ['/majors/', 'دليل التخصصات'], ['/scholarships/', 'أدلة المنح'], ['/academy/', 'الدورات'],
  ['/exchange-exam/', 'امتحان التبادل الثقافي'], ['/opportunities/file-prep', 'تجهيز ملف المنحة'], ['/opportunities/channels', 'القنوات الرسمية']];

function pages() {
  const D = load(['opportunities/data.js']).MEP_DATA;
  const SI = load(['opportunities/scholarships-index.js']);
  const SCH = SI.MEP_SCHOLARSHIPS || [];
  const M = load(['majors/data.js']).MEP_MAJORS;
  const ST = load(['stories/data.js']).MEP_STORIES;
  const courses = JSON.parse(rd('academy/content/index.json'));
  const stats = JSON.parse(rd('csca/guide/stats.json'));

  const sch = s => `<article><h3>${esc(L(s.title))}</h3><p>${esc(L(s.summary))}</p>` +
    (s.meta && s.meta.coverage ? `<p>التغطية: ${esc(L(s.meta.coverage))}</p>` : '') +
    `<p>الدولة: ${esc((s.cn || [])[0] || '')}${s.tags && s.tags.length ? ' · المراحل: ' + esc(s.tags.join('، ')) : ''}${s.url ? ' · ' + link(s.url, 'الموقع الرسمي') : ''}</p></article>`;
  const byTag = re => SCH.filter(s => (s.tags || []).some(t => re.test(t)));
  const detail = d => [
    d.badge && `<p><strong>${esc(L(d.badge))}</strong></p>`, d.about && `<p>${esc(L(d.about))}</p>`,
    d.deadlineNote && `<p>الموعد: ${esc(L(d.deadlineNote))}</p>`,
    items(d.coverage).length && '<h2>ماذا تغطي المنحة؟</h2>' + ul(items(d.coverage)),
    items(d.requirements).length && '<h2>الشروط والوثائق</h2>' + ul(items(d.requirements)),
    items(d.howToApply).length && '<h2>طريقة التقديم</h2>' + ul(items(d.howToApply)),
    items(d.notes).length && '<h2>ملاحظات مهمة</h2>' + ul(items(d.notes)),
    (d.applyUrl || d.sourceUrl) && `<p>${d.applyUrl ? link(d.applyUrl, 'رابط التقديم الرسمي') : ''}${d.applyUrl && d.sourceUrl ? ' · ' : ''}${d.sourceUrl ? link(d.sourceUrl, 'المصدر الرسمي') : ''}</p>`
  ].filter(Boolean).join('\n');

  const P = {};
  P['opportunities/index.html'] = `<h2>المنح الدراسية الموثقة (${SCH.length})</h2>\n${SCH.map(sch).join('\n')}\n<h2>أقسام الفرص</h2>` +
    '<ul>' + [['bachelor', 'منح البكالوريوس'], ['graduate', 'منح الماجستير والدكتوراه'], ['china-language', 'برامج اللغة الصينية'], ['exchange', 'منح التبادل الثقافي — اليمن'], ['hungary', 'المنحة المجرية'], ['kazakhstan', 'المنحة الكازاخستانية'],
      ['calendar', 'الرزنامة الأكاديمية'], ['compare', 'مقارنة المنح'], ['file-prep', 'تجهيز ملف المنحة'], ['templates', 'نماذج Word جاهزة'], ['map', 'خريطة الجامعات']].map(([u, t]) => `<li>${link('/opportunities/' + u, t)}</li>`).join('') + '</ul>';
  P['opportunities/bachelor.html'] = byTag(/بكالوريوس/).map(sch).join('\n');
  P['opportunities/graduate.html'] = byTag(/ماجستير|دكتوراه/).map(sch).join('\n');
  P['opportunities/china-language.html'] = D.opportunities.filter(o => o.category === 'china-language').map(o => `<article><h2>${esc(L(o.name))}</h2><p>${esc(L(o.program))}</p><ul>` +
    [['المدينة', o.city], ['المدة', o.duration], ['الرسوم', o.tuition], ['الموعد', o.deadlineNote]].filter(([, v]) => L(v)).map(([k, v]) => `<li>${k}: ${esc(L(v))}</li>`).join('') + '</ul>' +
    (items(o.eligibility).length ? '<h3>الشروط</h3>' + ul(items(o.eligibility)) : '') + (o.applyUrl ? `<p>${link(o.applyUrl, 'رابط التقديم الرسمي')}</p>` : '') + '</article>').join('\n');
  for (const k of ['exchange', 'hungary', 'kazakhstan']) if (D.details[k]) P['opportunities/' + k + '.html'] = detail(D.details[k]);
  const dl = [...D.compare.map(c => [L(c.name), L(c.country), c.deadline]), ...Object.values(D.details).map(d => [L(d.title), '', d.deadline])]
    .filter(r => r[2]).sort((a, b) => a[2].localeCompare(b[2]));
  P['opportunities/calendar.html'] = '<h2>مواعيد التقديم القادمة</h2><ul>' + dl.map(([n, c, d]) => `<li>${esc(d)} — ${esc(n)}${c ? ' (' + esc(c) + ')' : ''}</li>`).join('') + '</ul>';
  P['opportunities/compare.html'] = '<table><thead><tr><th>البرنامج</th><th>الدولة</th><th>النوع</th><th>الرسوم</th><th>المخصص الشهري</th><th>آخر موعد</th></tr></thead><tbody>' +
    D.compare.map(c => `<tr><td>${esc(L(c.name))}</td><td>${esc(L(c.country))}</td><td>${esc(L(c.type))}</td><td>${esc(L(c.tuition))}</td><td>${esc(L(c.stipend))}</td><td>${esc(c.deadline || '')}</td></tr>`).join('') + '</tbody></table>';
  P['opportunities/file-prep.html'] = `<h2>${esc(L(D.filePrep.general.title))}</h2>` + ul(D.filePrep.general.items.map(i => L(i.text))) +
    D.filePrep.scholarships.map(s => `<h2>${esc(L(s.name))}</h2>` + ul(s.items.map(i => L(i.text)))).join('\n');
  P['opportunities/templates.html'] = '<ul>' + D.templates.map(t => `<li><strong>${esc(L(t.name))}</strong>: ${esc(L(t.desc))}</li>`).join('') + '</ul>';
  P['opportunities/map.html'] = '<ul>' + D.mapCities.map(m => `<li><strong>${esc(L(m.city))} (${esc(L(m.country))})</strong>: ${esc((m.unis || []).map(L).join('، '))}</li>`).join('') + '</ul>';
  P['opportunities/channels.html'] = `<ul><li>${link(D.contact.telegram, 'قناة تليجرام: t.me/mideast99')}</li><li>${link('https://wa.me/' + D.contact.whatsapp, 'واتساب: ' + D.contact.phone)}</li></ul>`;

  P['majors/index.html'] = `<p>${fmtN(M.list.length)} تخصصًا جامعيًا في ${M.cats.length} مجالات، مع وصف كل تخصص ومدة الدراسة والمواد والوظائف.</p>\n` + M.cats.map(c => {
    const list = M.list.filter(m => (m.c || []).includes(c.id));
    return list.length ? `<h2>${esc(c.ar)}</h2><p>${esc(c.sub || '')}</p><ul>` + list.map(m => `<li><strong>${esc(m.ar)}</strong> (${esc(m.en)}): ${esc(m.s)}${m.y ? ' — المدة: ' + esc(m.y) : ''}</li>`).join('') + '</ul>' : '';
  }).join('\n');
  P['stories/index.html'] = '<ul>' + ST.list.map(s => `<li><strong>${esc(s.ar)}</strong> — ${esc(s.role || '')}${s.from ? ' (' + esc(s.from) + ')' : ''}: ${esc(s.tz || '')}</li>`).join('') + '</ul>';
  P['academy/index.html'] = '<h2>دورات الأكاديمية المكتوبة</h2><ul>' + courses.map(c => `<li><strong>${esc(L(c.title))}</strong>: ${esc(L(c.meta && c.meta.subtitle))}</li>`).join('') + '</ul>' +
    '<h2>مجالات الدورات</h2>' + ul(['الذكاء الاصطناعي', 'البرمجة', 'علوم البيانات', 'اللغات', 'الأعمال والإدارة', 'المهارات التقنية', 'المهارات الأكاديمية']) +
    '<p>إضافة إلى دورات مجانية مختارة من منصات عالمية مثل CS50 من هارفارد وKaggle Learn وfreeCodeCamp وElements of AI، مع وصف وخطة دراسة بالعربية.</p>';
  P['explore/index.html'] = '<ul>' + [['scholarships', 'المنح الدراسية', D.stats.scholarships], ['universities', 'الجامعات', D.stats.universities], ['countries', 'الدول', D.stats.countries], ['tests', 'الاختبارات الدولية', D.stats.tests],
    ['courses', 'الدورات', D.stats.courses], ['articles', 'المقالات والأدلة', D.stats.guides], ['services', 'الخدمات', 0], ['jobs', 'الوظائف والتدريب', 0], ['tools', 'الأدوات الذكية', 0]]
    .map(([k, t, n]) => `<li>${link('/explore/#/' + k, t)}${n ? ' (' + fmtN(n) + ')' : ''}</li>`).join('') + '</ul>';
  const subj = { math: 'الرياضيات', physics: 'الفيزياء', chemistry: 'الكيمياء', chinese: 'اللغة الصينية' };
  P['csca/index.html'] = `<p>بنك أسئلة من ${fmtN(stats.total)} سؤالًا محلولًا بشرح وسبب لكل إجابة، و${stats.papers} نموذج اختبار تجريبي وسابق، و${stats.lessons} درسًا حسب المنهج الرسمي لاختبار الكفاءة الدراسية الصيني (China Scholastic Competency Assessment).</p>` +
    '<ul>' + Object.entries(stats.bySubject).map(([k, n]) => `<li>${subj[k] || k}: ${fmtN(n)} سؤالًا</li>`).join('') + '</ul>' +
    '<h2>دليل اختبار CSCA</h2><ul>' + [['', 'الدليل الشامل'], ['registration/', 'التسجيل والرسوم'], ['syllabus/', 'المنهج'], ['mathematics/', 'الرياضيات'], ['physics/', 'الفيزياء'], ['chemistry/', 'الكيمياء'], ['chinese/', 'اللغة الصينية'],
      ['question-bank/', 'بنك الأسئلة'], ['mock-exams/', 'الاختبارات التجريبية'], ['study-plan/', 'خطة المذاكرة'], ['faq/', 'الأسئلة الشائعة']].map(([u, t]) => `<li>${link('/csca/guide/' + u, t)}</li>`).join('') + '</ul>' +
    `<p>English: ${link('/csca/guide/en/', 'CSCA guide in English')} · 中文: ${link('/csca/guide/zh/', 'CSCA中文指南')}</p>`;
  P['exchange-exam/index.html'] = `<p>تدرّب على امتحان المفاضلة لمنح التبادل الثقافي في اليمن: ${fmtN(D.stats.exchange)} سؤالًا في الكيمياء والرياضيات واللغة الإنجليزية مع نماذج امتحانات سابقة وتصحيح فوري.</p>`;
  return P;
}

const STYLE = '<script>document.documentElement.classList.add("mep-js")</script><style>.mep-js .mep-pre{display:none}.mep-pre{max-width:960px;margin:0 auto;padding:20px 16px 48px;font:16px/1.85 system-ui,"Segoe UI",Tahoma,sans-serif;color:#0B1F3A}.mep-pre a{color:#8B0E1D}.mep-pre table{border-collapse:collapse;width:100%}.mep-pre th,.mep-pre td{border:1px solid #E3E8F0;padding:6px 8px;text-align:start}</style>';

function block(f, h, body) {
  const title = ((h.match(/<title>([^<]*)<\/title>/) || [])[1] || '').trim();
  const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const name = title.split(' | ')[0];
  return '<!--pre:start-->\n' + STYLE + '\n<div class="mep-pre" id="mepPre">\n' +
    `<p>${link('/', 'منصة الشرق الأوسط التعليمية')}</p>\n<h1>${name}</h1>\n${desc ? `<p>${desc}</p>\n` : ''}${body ? body + '\n' : ''}` +
    '<nav aria-label="أقسام المنصة"><ul>' + NAV.map(([u, t]) => `<li>${link(u, t)}</li>`).join('') + '</ul></nav>\n</div>\n<!--pre:end-->';
}

/* الصفحات المستهدفة: كل صفحة عامة لا يحمل جسمها نصًا قبل تشغيل الجافاسكربت */
function targets() {
  const files = require('child_process').execSync("git ls-files '*.html'", { cwd: ROOT }).toString().trim().split('\n');
  return files.filter(f => !/(^|\/)(admin|verify|visibility|account)\.html$|^(404|offline)\.html$|^templates\/|^(en|zh)\/|^csca\/guide\//.test(f)).filter(f => {
    const h = rd(f);
    if (/http-equiv="refresh"/i.test(h)) return false;
    if (h.includes('<!--pre:start-->')) return true; // keep the numbers of an existing block up to date
    const b = h.slice(h.indexOf('<body')).replace(/<!--pre:start-->[\s\S]*?<!--pre:end-->/, '').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/g, '');
    return b.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().length < 300;
  });
}

function run(write) {
  const P = pages(); const T = targets(); let n = 0;
  for (const f of T) {
    const p = path.join(ROOT, f); const h = fs.readFileSync(p, 'utf8');
    const blk = block(f, h, P[f] || '');
    const nh = /<!--pre:start-->[\s\S]*?<!--pre:end-->/.test(h) ? h.replace(/<!--pre:start-->[\s\S]*?<!--pre:end-->/, () => blk) : h.replace(/(<body[^>]*>)/i, (m) => m + '\n' + blk);
    if (nh !== h) { write(p, nh); n++; }
  }
  return { pages: T.length, written: n };
}
module.exports = { run };
if (require.main === module) console.log(run((p, s) => fs.writeFileSync(p, s)));
