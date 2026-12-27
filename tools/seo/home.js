#!/usr/bin/env node
/* Homepage content in three languages (ar = /, en = /en/, zh = /zh/).
   - Numbers come from the real sources at build time: CSCA bank (csca/guide/stats.json),
     the exchange-exam bank (exchange-exam/data), and the database via public_platform_stats()
     saved in tools/seo/db-stats.json (refreshed by the "Stats refresh" workflow).
   - Writes the Arabic sections into index.html between <!--home:a-->…<!--/home:a--> and <!--home:b-->…<!--/home:b-->,
     and writes en/index.html and zh/index.html.
   Usage: node tools/seo/home.js            (also run by build.js) */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const SITE = 'https://middleeast.stream';
const T = (ar, en, zh) => ({ ar, en, zh });
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = n => Number(n).toLocaleString('en-US');
const { cards, majorsCount } = require('./home-cards');

function exchangeStats() {
  const w = {}, c = { window: w }; vm.createContext(c);
  for (const f of ['bank_chem', 'bank_eng', 'bank_math', 'past']) vm.runInContext(fs.readFileSync(path.join(ROOT, 'exchange-exam/data', f + '.js'), 'utf8'), c);
  const bank = Object.values(w.EXX_BANK).reduce((a, x) => a + x.length, 0);
  const papers = w.EXX_PAST.length;
  const pastQ = w.EXX_PAST.reduce((a, p) => a + Object.values(p.secs || {}).reduce((b, s) => b + s.length, 0), 0);
  return { bank, papers, pastQ, total: bank + pastQ };
}
function numbers() {
  const cs = JSON.parse(fs.readFileSync(path.join(ROOT, 'csca/guide/stats.json'), 'utf8'));
  const db = JSON.parse(fs.readFileSync(path.join(__dirname, 'db-stats.json'), 'utf8'));
  const ex = exchangeStats(), cat = db.catalog || {};
  return {
    csca: cs.total, cscaPapers: cs.papers, cscaLessons: cs.lessons, sims: cs.simulations, terms: cs.glossaryTerms,
    exchange: ex.total, exchangePapers: ex.papers,
    academyCourses: db.academy_courses, academyLessons: db.academy_lessons, academyQ: db.academy_questions,
    totalQ: cs.total + ex.total + db.academy_questions, lessons: cs.lessons + db.academy_lessons, tests: cs.papers + ex.papers,
    universities: cat.university || 0, scholarships: cat.scholarship || 0, testGuides: cat.test || 0, courseDir: cat.course || 0, aiTools: cat.ai || 0,
    dbDate: String(db.generated_at || '').slice(0, 10), cscaDate: cs.dataUpdated
  };
}

/* ---------- content ---------- */
const H = {
  title: T('منصة الشرق الأوسط | CSCA والمنح الدراسية والتعليم الإلكتروني', 'Middle East Educational Platform | CSCA Exam Prep, Scholarships & Online Learning', '中东教育平台 | CSCA备考、来华留学奖学金与在线学习'),
  desc: T('استعد لاختبار CSCA مع منصة الشرق الأوسط التعليمية، واكتشف بنوك الأسئلة والاختبارات التجريبية والشروحات العلمية والمنح الدراسية والدورات التعليمية.',
    'Prepare for the CSCA exam with the Middle East Educational Platform: question banks, mock exams, syllabus lessons, Chinese Government Scholarship guides and online courses, in Arabic, English and Chinese.',
    '中东教育平台助你备考CSCA：题库、模拟考试、大纲课程讲解、中国政府奖学金申请指南与在线课程，支持阿拉伯语、英语和中文。'),
  h1: T('مؤسسة الشرق الأوسط التعليمية', 'Middle East Educational Platform', '中东教育平台'),
  h1sub: T('منصة متكاملة للتحضير لاختبار CSCA والمنح الدراسية والتعليم الإلكتروني', 'An all-in-one platform for CSCA exam preparation, scholarships and online learning', '集CSCA备考、留学奖学金与在线学习于一体的平台'),
  intro: n => T(`منصة تعليمية مجانية تساعد الطلاب على الدراسة في الصين وخارجها: التحضير لاختبار CSCA الصيني بشرح منهج CSCA بالعربية والإنجليزية والصينية، وبنك أسئلة CSCA من ${fmt(n.csca)} سؤال مع الحلول، ونماذج امتحانات CSCA واختبارات تجريبية، إلى جانب أدلة المنح الدراسية في الصين ومنحة الحكومة الصينية CSC، والتدريب على امتحان التبادل الثقافي اليمني، ودورات بشهادات قابلة للتحقق.`,
    `A free educational platform that helps students study in China and beyond: CSCA exam preparation with syllabus lessons in Arabic, English and Chinese, a CSCA question bank of ${fmt(n.csca)} questions with solutions, CSCA mock exams and practice tests, plus guides to scholarships in China and the Chinese Government Scholarship (CSC), practice for the Yemeni cultural-exchange exam, and courses with verifiable certificates.`,
    `面向国际学生的免费教育平台，助你来华留学：CSCA考试备考，提供阿、英、中三语大纲讲解，CSCA题库收录${fmt(n.csca)}道题并附解析，另有CSCA模拟考试；同时提供来华留学与中国政府奖学金申请指南、也门文化交流考试练习，以及可核验证书的在线课程。`),
  cta1: T('ابدأ التحضير لـ CSCA', 'Start CSCA preparation', '开始CSCA备考'),
  cta2: T('استكشف المنح الدراسية', 'Explore scholarships', '浏览奖学金'),
  offerT: T('ماذا تقدم منصة الشرق الأوسط؟', 'What does the platform offer?', '平台提供哪些服务？'),
  whyT: T('لماذا تختار منصة الشرق الأوسط؟', 'Why choose the Middle East Educational Platform?', '为什么选择中东教育平台？'),
  numT: T('المنصة بالأرقام', 'The platform in numbers', '平台数据'),
  numNote: n => T(`أرقام فعلية تُحسب تلقائيًا من بنوك الأسئلة وقاعدة البيانات (آخر تحديث ${n.dbDate}).`, `Actual figures computed automatically from the question banks and the database (updated ${n.dbDate}).`, `数据由题库与数据库自动统计（更新于${n.dbDate}）。`),
  faqT: T('الأسئلة الشائعة عن المنصة واختبار CSCA', 'FAQ: the platform and the CSCA exam', '关于平台与CSCA的常见问题'),
  chT: T('قنواتنا ومجتمعاتنا التعليمية', 'Our official channels and communities', '官方频道与学习社群'),
  chSub: T('تابع مواعيد المنح وتحديثات CSCA وأسئلة التدريب اليومية عبر قنواتنا الرسمية.', 'Follow scholarship deadlines, CSCA updates and daily practice questions on our official channels.', '关注官方频道，获取奖学金截止日期、CSCA动态与每日练习题。'),
  go: T('ادخل', 'Open', '进入'),
  langNote: T('', 'Most service pages are in Arabic; the CSCA guide is fully available in English.', '多数服务页面为阿拉伯语；CSCA指南提供完整中文版。')
};

/* href: Arabic site paths (root-relative, no leading slash); {lang} pages exist for the CSCA guide */
const SERVICES = n => [
  ['exam', T('التحضير لاختبار CSCA', 'CSCA exam preparation', 'CSCA考试备考'), T(`دليل شامل لاختبار القبول في الجامعات الصينية CSCA 2027: الصيغة والمواد والتسجيل، مع ${n.cscaLessons} درسًا منهجيًا.`, `A complete guide to CSCA 2027, the Chinese university admission test: format, subjects and registration, with ${n.cscaLessons} syllabus lessons.`, `CSCA 2027 来华本科入学考试全攻略：考试形式、科目与报名，附${n.cscaLessons}节大纲课程。`), 'csca/guide/', true],
  ['bank', T('بنك الأسئلة والاختبارات التجريبية', 'Question bank and mock exams', '题库与模拟考试'), T(`بنك أسئلة CSCA من ${fmt(n.csca)} سؤال مع الحلول، و${n.cscaPapers} نموذجًا من امتحانات CSCA السابقة بتوقيت حقيقي.`, `A CSCA question bank of ${fmt(n.csca)} questions with solutions and ${n.cscaPapers} timed CSCA past papers and mock exams.`, `CSCA题库${fmt(n.csca)}道题附解析，${n.cscaPapers}套真实计时的历年真题与模拟卷。`), 'csca/guide/question-bank/', true],
  ['book', T('شرح المناهج العلمية', 'Syllabus lessons', '大纲课程讲解'), T('شرح منهج CSCA بالعربية: رياضيات CSCA وفيزياء CSCA وكيمياء CSCA، لكل درس أفكار رئيسية وأمثلة محلولة وأخطاء شائعة.', 'CSCA Mathematics, Physics and Chemistry explained lesson by lesson, with key ideas, worked examples and common traps.', 'CSCA数学、物理、化学逐课讲解：要点、例题与易错点。'), 'csca/guide/syllabus/', true],
  ['globe', T('المعجم العلمي متعدد اللغات', 'Multilingual science glossary', '多语种科学术语表'), T(`${n.terms} مصطلحًا في الرياضيات والفيزياء والكيمياء بالعربية والإنجليزية والصينية مع النطق.`, `${n.terms} Mathematics, Physics and Chemistry terms in Arabic, English and Chinese with pinyin.`, `${n.terms}个数理化术语，阿英中三语对照并附拼音。`), 'csca/guide/glossary/', true],
  ['spark', T('الذكاء الاصطناعي التعليمي', 'AI-powered learning', '人工智能教育'), T(`مساعد دراسة ذكي يعمل داخل متصفحك دون إرسال أسئلتك لأي خادم، ومستشار للتخصصات، ودليل يضم ${n.aiTools} أداة ذكاء اصطناعي للطلاب.`, `An AI study assistant that runs inside your browser without sending your questions to any server, a majors advisor, and a directory of ${n.aiTools} AI tools for students.`, `在浏览器本地运行、不上传问题的AI学习助手，专业选择顾问，以及收录${n.aiTools}个学生AI工具的目录。`), 'explore/#/ai'],
  ['grad', T('المنح الدراسية الدولية', 'International scholarships', '国际奖学金'), T(`منح دراسية موثقة من مصادرها الرسمية للبكالوريوس والماجستير والدكتوراه، منها منح ممولة بالكامل، مع دليل يضم ${fmt(n.universities)} جامعة.`, `Verified scholarships for bachelor's, master's and PhD studies, including fully funded ones, plus a directory of ${fmt(n.universities)} universities.`, `本、硕、博奖学金信息均核实自官方来源，含全额奖学金，另有${fmt(n.universities)}所大学名录。`), 'opportunities/'],
  ['flag', T('منحة الحكومة الصينية CSC', 'Chinese Government Scholarship (CSC)', '中国政府奖学金'), T('دليل الدراسة في الصين: منحة الحكومة الصينية CSC، والتسجيل في الجامعات الصينية، والمستندات والمواعيد خطوة بخطوة.', 'Study in China: the Chinese Government Scholarship (CSC), applying to Chinese universities, documents and deadlines step by step.', '来华留学：中国政府奖学金申请、中国大学申请材料与时间节点详解。'), 'scholarships/china-comprehensive.html'],
  ['swap', T('التبادل الثقافي', 'Yemeni cultural-exchange exam', '也门文化交流考试'), T(`تدريب على امتحان المفاضلة للتبادل الثقافي اليمني: ${fmt(n.exchange)} سؤالًا في الكيمياء والرياضيات واللغة الإنجليزية، و${n.exchangePapers} نماذج سابقة.`, `Practice for the Yemeni cultural-exchange selection exam: ${fmt(n.exchange)} Chemistry, Mathematics and English questions and ${n.exchangePapers} past papers.`, `也门文化交流选拔考试练习：化学、数学、英语共${fmt(n.exchange)}题，另有${n.exchangePapers}套往年试卷。`), 'exchange-exam/'],
  ['lang', T('دورات واختبارات اللغات', 'Language courses and tests', '语言课程与考试'), T(`دليل للتحضير لاختبار IELTS وTOEFL وHSK وYÖS ضمن ${n.testGuides} دليل اختبار، و${n.courseDir} دورة لغات ومهارات مجانية مختارة (إنجليزية وصينية وتركية).`, `IELTS, TOEFL, HSK and YÖS preparation guides among ${n.testGuides} test guides, and ${n.courseDir} selected free language and skills courses (English, Chinese, Turkish).`, `雅思、托福、HSK、YÖS等${n.testGuides}个考试指南，以及${n.courseDir}门精选免费语言与技能课程（英语、中文、土耳其语）。`), 'explore/#/tests'],
  ['cap', T('دورات تطوير المهارات', 'Skills courses', '技能课程'), T(`${n.academyCourses} دورة مكتوبة في أكاديمية الشرق الأوسط (${n.academyLessons} درسًا و${n.academyQ} سؤالًا) منها «الذكاء الاصطناعي للطلاب» و«احتراف المنح الدراسية».`, `${n.academyCourses} written courses in the Middle East Academy (${n.academyLessons} lessons, ${n.academyQ} questions), including AI for Students and the Scholarship Masterclass.`, `中东学院${n.academyCourses}门图文课程（${n.academyLessons}节课、${n.academyQ}道题），包括“学生AI入门”和“奖学金申请大师课”。`), 'academy/'],
  ['award', T('الشهادات التعليمية', 'Certificates', '学习证书'), T('شهادات إتمام للدورات واختبارات شهادة CSCA، لكل شهادة رقم يمكن التحقق منه علنًا.', 'Completion certificates for courses and CSCA certificate tests, each with a number anyone can verify.', '课程结业证书与CSCA证书测试，每张证书均有可公开核验的编号。'), 'academy/verify.html'],
  ['chart', T('متابعة تقدم الطالب', 'Progress tracking', '学习进度跟踪'), T('حساب مجاني يحفظ تقدمك في الدروس والاختبارات والمنح المحفوظة، مع نقاط ومستويات وتنبيهات.', 'A free account that saves your progress in lessons and tests and your saved scholarships, with points, levels and alerts.', '免费账户保存课程、测试进度和收藏的奖学金，并提供积分、等级和提醒。'), 'opportunities/account.html'],
  ['bell', T('الأخبار والفرص التعليمية', 'News and opportunities', '教育资讯与机会'), T('الرزنامة الأكاديمية لمواعيد التقديم، والفرص التعليمية الدولية الجديدة فور إعلانها رسميًا.', 'An academic calendar of application deadlines and new international student opportunities as they are officially announced.', '学术日历汇总申请截止日期，第一时间发布官方公布的国际学生机会。'), 'opportunities/calendar.html'],
  ['users', T('المجتمعات والقنوات الطلابية', 'Student communities', '学生社群'), T('قناة تيليجرام وقناة ومجموعة واتساب لتبادل الخبرات وطرح الأسئلة مع طلاب آخرين.', 'A Telegram channel and WhatsApp channel and group to ask questions and share experience with other students.', 'Telegram频道及WhatsApp频道和群组，与其他学生交流答疑。'), '#channels']
];

const WHY = [
  [T('محتوى بثلاث لغات', 'Content in three languages', '三语内容'), T('الشرح والأسئلة متاحة بالعربية والإنجليزية والصينية، فيمكن دراسة CSCA باللغة العربية ثم التدرّب بلغة الاختبار.', 'Explanations and questions are available in Arabic, English and Chinese, so you can learn in Arabic and practise in the language of the test.', '讲解与题目提供阿、英、中三语，可用母语学习、用考试语言练习。')],
  [T('شروحات منظمة حسب المنهج', 'Syllabus-ordered lessons', '按大纲编排'), T('الدروس مرتبة حسب منهج CSCA الرسمي، وكل سؤال مربوط بالدرس الذي يشرحه.', 'Lessons follow the official CSCA syllabus and every question is linked to the lesson that explains it.', '课程按CSCA官方大纲编排，每道题都关联到对应课程。')],
  [T('أسئلة بمستويات متنوعة', 'Questions at every level', '难度分级'), T('أسئلة سهلة ومتوسطة وصعبة، من دورات CSCA السابقة ومن تمارين المنهج.', 'Easy, medium and hard questions, from past CSCA sessions and syllabus exercises.', '易、中、难三级题目，来自CSCA历年真题与大纲练习。')],
  [T('اختبارات تحاكي الامتحان', 'Exam-like mock tests', '仿真模考'), T('اختبارات تجريبية بنفس عدد الأسئلة ومدة الاختبار الحقيقي، مع تصحيح فوري.', 'Mock exams with the real number of questions and timing, marked instantly.', '模拟考试题量与时长与真实考试一致，即时评分。')],
  [T('حلول مفصلة', 'Detailed solutions', '详细解析'), T('كل سؤال في بنك الأسئلة له إجابة وشرح مكتوب، لا مجرد مفتاح إجابات.', 'Every bank question has a written explanation, not just an answer key.', '题库每道题都有文字解析，而不仅是答案。')],
  [T('ذكاء اصطناعي يحترم خصوصيتك', 'Private AI assistance', '保护隐私的AI'), T('مساعد الدراسة الذكي يعمل على جهازك، فلا تُرسل أسئلتك إلى خوادم خارجية.', 'The AI study assistant runs on your device, so your questions are not sent to outside servers.', 'AI学习助手在本地设备运行，问题不会上传到外部服务器。')],
  [T('تجربة تفاعلية', 'Interactive learning', '交互式学习'), T(`محاكاة تفاعلية للفيزياء والرياضيات والكيمياء تجعل المفاهيم مرئية.`, 'Interactive physics, maths and chemistry simulations make concepts visible.', '物理、数学、化学交互实验让概念一目了然。')],
  [T('متابعة مستواك', 'Track your level', '掌握学习水平'), T('اختبار تحديد مستوى، وقائمة بأخطائك، وتقدّم محفوظ في حسابك.', 'A placement test, a list of your mistakes and progress saved to your account.', '分级测试、错题本，学习进度自动保存。')],
  [T('تحديث مستمر', 'Continuously updated', '持续更新'), T('تُضاف أسئلة الدورات الجديدة بعد كل اختبار، وتُراجع المنح عند صدور إعلاناتها الرسمية.', 'New session questions are added after each exam and scholarships are reviewed when official announcements are published.', '每次考试后补充新题，奖学金信息随官方公告更新。')],
  [T('دعم الدراسة بالخارج', 'Support for studying abroad', '留学支持'), T('أدلة ملف المنحة وقوائم التحقق ونماذج جاهزة لخطاب الدافع والسيرة الذاتية.', 'Scholarship-file guides, checklists and ready templates for motivation letters and CVs.', '奖学金材料指南、清单，以及动机信和简历模板。')],
  [T('كل شيء في مكان واحد', 'Everything in one place', '一站式服务'), T('من اختيار التخصص إلى الاختبار والمنحة والتقديم، في منصة واحدة مجانية.', 'From choosing a major to the test, the scholarship and the application, on one free platform.', '从选专业到考试、奖学金与申请，一个免费平台全部搞定。')]
];

const FAQ = n => [
  [T('ما هي منصة الشرق الأوسط التعليمية؟', 'What is the Middle East Educational Platform?', '什么是中东教育平台？'), T('منصة تعليمية مستقلة ومجانية تديرها مؤسسة الشرق الأوسط التعليمية، تجمع التحضير لاختبار CSCA، وأدلة المنح الدراسية والدراسة في الصين، والتدريب على امتحان التبادل الثقافي، ودورات بشهادات، في موقع واحد.', 'An independent, free educational platform run by the Middle East Educational Platform foundation. It brings together CSCA preparation, scholarship and study-in-China guides, cultural-exchange exam practice and certified courses in one place.', '由中东教育平台运营的独立免费教育平台，集CSCA备考、奖学金与来华留学指南、文化交流考试练习及证书课程于一体。')],
  [T('ما هو اختبار CSCA الصيني؟', 'What is the CSCA exam?', 'CSCA考试是什么？'), T('اختبار CSCA (China Scholastic Competency Assessment) هو اختبار القبول الموحّد للطلاب الدوليين المتقدمين لمرحلة البكالوريوس في الجامعات الصينية، ينظّمه مجلس المنح الصيني CSC، ويشمل الرياضيات والفيزياء والكيمياء واللغة الصينية المهنية.', 'The CSCA (China Scholastic Competency Assessment) is the standard admission test for international bachelor\'s applicants to Chinese universities. It is organised by the China Scholarship Council (CSC) and covers Mathematics, Physics, Chemistry and Professional Chinese.', 'CSCA（来华留学本科入学学业水平测试）是国际学生申请中国大学本科的统一入学考试，由国家留学基金委（CSC）组织，考数学、物理、化学和专业中文。')],
  [T('كيف أستعد لاختبار CSCA؟', 'How do I prepare for the CSCA?', '如何备考CSCA？'), T('ادرس دروس كل وحدة حسب المنهج، ثم حلّ أسئلة بنك الأسئلة المشروحة، وأدِّ اختبارات تجريبية بتوقيت حقيقي، وراجع أخطاءك. خطة الأسابيع الاثني عشر في دليل CSCA ترتب لك ذلك.', 'Study each unit\'s lessons in syllabus order, solve explained questions from the bank, take timed mock exams and review your mistakes. The 12-week plan in our CSCA guide lays this out.', '按大纲逐单元学习课程，练习带解析的题库，进行计时模考并复盘错题。CSCA指南中的12周计划已为你安排好。')],
  [T('ما أفضل المواقع للتحضير لاختبار CSCA؟', 'What are the best websites to prepare for the CSCA?', '备考CSCA有哪些好的网站？'), T(`ابدأ بالموقع الرسمي csca.cn للتسجيل والمنهج، ثم اختر منصة تدريب تتيح شرحًا بلغتك وأسئلة محلولة واختبارات تجريبية. منصة الشرق الأوسط توفر ذلك مجانًا بالعربية والإنجليزية والصينية مع ${fmt(n.csca)} سؤال مشروح.`, `Start with the official site csca.cn for registration and the syllabus, then pick a practice platform with explanations in your language, solved questions and mock exams. The Middle East Educational Platform offers this free in Arabic, English and Chinese with ${fmt(n.csca)} explained questions.`, `报名与大纲以官网 csca.cn 为准；练习平台应提供母语讲解、真题解析与模拟考试。中东教育平台免费提供阿、英、中三语内容及${fmt(n.csca)}道解析题。`)],
  [T('أين أجد أسئلة CSCA مع الحلول؟', 'Where can I find CSCA questions with answers?', '哪里有带答案的CSCA题目？'), T('في بنك أسئلة CSCA على المنصة، وفي صفحة «أسئلة محلولة» ونماذج التدريب المجانية بدليل CSCA، وكلها مع الإجابة والشرح.', 'In the platform\'s CSCA question bank, and on the Solved questions and Free practice pages of the CSCA guide, all with answers and explanations.', '可在平台CSCA题库、CSCA指南的“真题解析”和“免费练习卷”页面找到，均附答案与解析。')],
  [T('هل توفر منصة الشرق الأوسط اختبارات تجريبية؟', 'Does the platform offer mock exams?', '平台有模拟考试吗？'), T(`نعم، ${n.cscaPapers} نموذجًا من امتحانات CSCA السابقة والاختبارات الرسمية التجريبية بتوقيت حقيقي وتصحيح فوري، إضافة إلى ${n.exchangePapers} نماذج سابقة لامتحان التبادل الثقافي.`, `Yes: ${n.cscaPapers} CSCA past papers and official mock tests with real timing and instant marking, plus ${n.exchangePapers} past papers for the cultural-exchange exam.`, `有：${n.cscaPapers}套CSCA历年真题与官方模拟卷，真实计时、即时评分；另有${n.exchangePapers}套文化交流考试往年试卷。`)],
  [T('هل يمكن دراسة CSCA باللغة العربية؟', 'Can I study for the CSCA in Arabic?', '可以用阿拉伯语学习CSCA吗？'), T('نعم، كل الدروس والشروحات متاحة بالعربية مع المصطلحات بالإنجليزية والصينية، لأن الاختبار نفسه يُقدَّم بالصينية أو الإنجليزية فقط.', 'Yes. All lessons and explanations are available in Arabic with the English and Chinese terms, because the test itself is only offered in Chinese or English.', '可以。所有课程与解析均有阿拉伯语版本，并标注中英文术语，因为考试本身只提供中文或英文。')],
  [T('هل توفر المنصة محتوى مجانيًا؟', 'Is the content free?', '内容免费吗？'), T('نعم، دليل CSCA وبنك الأسئلة والاختبارات التجريبية وأدلة المنح وامتحان التبادل الثقافي مجانية.', 'Yes. The CSCA guide, question bank, mock exams, scholarship guides and the cultural-exchange exam practice are free.', '是的，CSCA指南、题库、模拟考试、奖学金指南和文化交流考试练习均免费。')],
  [T('كيف أقدم على منحة الحكومة الصينية؟', 'How do I apply for the Chinese Government Scholarship?', '如何申请中国政府奖学金？'), T('يتم التقديم عبر منصة Campus China أو سفارة الصين في بلدك أو الجامعة مباشرة حسب نوع المنحة، ومتقدمو البكالوريوس يحتاجون نتيجة CSCA. الدليل الشامل للمنح الصينية على المنصة يشرح المستندات والمواعيد.', 'Applications go through Campus China, the Chinese embassy in your country or the university, depending on the scholarship type; bachelor\'s applicants need CSCA results. Our China scholarships guide explains the documents and deadlines.', '根据奖学金类别，通过“留学中国”平台、中国驻当地使馆或高校申请；本科申请者需提供CSCA成绩。平台的中国奖学金指南详细说明材料与时间。')],
  [T('كيف أستعد لامتحان التبادل الثقافي اليمني؟', 'How do I prepare for the Yemeni cultural-exchange exam?', '如何准备也门文化交流考试？'), T(`تدرّب على ${fmt(n.exchange)} سؤالًا في الكيمياء والرياضيات واللغة الإنجليزية مع الإجابات، ثم حلّ النماذج السابقة بتوقيت الامتحان في صفحة امتحان المفاضلة.`, `Practise ${fmt(n.exchange)} Chemistry, Mathematics and English questions with answers, then take the past papers under exam timing on the selection-exam page.`, `练习化学、数学、英语共${fmt(n.exchange)}道带答案的题目，再在选拔考试页面按考试时间完成往年试卷。`)],
  [T('ما الدورات التعليمية التي تقدمها المنصة؟', 'Which courses does the platform offer?', '平台提供哪些课程？'), T(`أكاديمية CSCA بدروس المنهج الكاملة، و${n.academyCourses} دورة مكتوبة في أكاديمية الشرق الأوسط («الذكاء الاصطناعي للطلاب» و«احتراف المنح الدراسية»)، ودليل لدورات اللغات والمهارات المجانية.`, `The CSCA Academy with full syllabus lessons, ${n.academyCourses} written courses in the Middle East Academy (AI for Students and the Scholarship Masterclass), and a directory of free language and skills courses.`, `CSCA学院完整大纲课程、中东学院${n.academyCourses}门图文课程（“学生AI入门”“奖学金申请大师课”），以及免费语言与技能课程目录。`)],
  [T('هل تقدم المنصة شهادات للطلاب؟', 'Does the platform give certificates?', '平台颁发证书吗？'), T('نعم، شهادة إتمام لكل دورة في الأكاديمية، وشهادات لاختبارات CSCA على المنصة، ولكل شهادة رقم يمكن التحقق منه. هذه شهادات من المنصة وليست شهادات رسمية من جهة الاختبار.', 'Yes: a completion certificate for each Academy course and certificates for the platform\'s CSCA tests, each verifiable by its number. They are platform certificates, not official certificates from the test organizer.', '是的：学院课程结业证书与平台CSCA测试证书，均可凭编号核验。证书由平台颁发，并非考试主办方的官方证书。')]
];

const CH = [
  ['https://t.me/mideast99', T('قناة تيليجرام', 'Telegram channel', 'Telegram 频道'), 't.me/mideast99'],
  ['https://whatsapp.com/channel/0029Vb9AeZJ4Crfb0EbrLQ0u', T('قناة واتساب', 'WhatsApp channel', 'WhatsApp 频道'), 'WhatsApp Channel'],
  ['https://chat.whatsapp.com/CyLPHUCqurZAqID2xtsPwe', T('مجموعة واتساب للطلاب', 'WhatsApp student group', 'WhatsApp 学生群'), 'WhatsApp Group']
];

/* small inline icon set (Lucide paths) */
const IC = {
  exam: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  bank: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  spark: '<path d="M12 3l1.9 5.8L20 10l-5.1 3.2L16.5 19 12 15.5 7.5 19l1.6-5.8L4 10l6.1-1.2z"/>',
  grad: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  flag: '<path d="M4 22V4a1 1 0 0 1 1-1h12l-2 4 2 4H5"/>',
  swap: '<path d="M7 7h13l-3-3M17 17H4l3 3"/>',
  lang: '<path d="M5 8l6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>',
  cap: '<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8M12 18v3"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 13.5L17 22l-5-3-5 3 1.5-8.5"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  check: '<path d="M20 6L9 17l-5-5"/>'
};
const svg = k => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k] || IC.check}</svg>`;

function hrefFor(h, lg, guide, base) {
  if (h[0] === '#') return h;
  if (guide && lg !== 'ar') return base + h.replace('csca/guide/', 'csca/guide/' + lg + '/');
  return base + h;
}
const L = (o, lg) => o[lg];

function blockA(lg, n, base) {
  const nums = [[n.totalQ, T('سؤالًا تدريبيًا مع الإجابات', 'practice questions with answers', '道带答案练习题')], [n.csca, T('سؤال CSCA مشروح', 'explained CSCA questions', '道CSCA解析题')],
    [n.exchange, T('سؤال للتبادل الثقافي', 'cultural-exchange questions', '道文化交流考试题')], [n.lessons, T('درسًا', 'lessons', '节课')], [n.tests, T('اختبارًا ونموذجًا سابقًا', 'tests and past papers', '套模考与真题')],
    [n.academyCourses, T('دورات بشهادات', 'certified courses', '门证书课程')], [n.scholarships, T('منحة في الدليل', 'scholarships in the directory', '项奖学金')], [n.universities, T('جامعة في الدليل', 'universities in the directory', '所大学')],
    [n.sims, T('محاكاة تفاعلية للعلوم', 'interactive science simulations', '个科学交互实验')], [3, T('لغات', 'languages', '种语言')]];
  return `<section class="mep-wrap hs" id="services" aria-labelledby="hsOfferT">
<h2 class="home-sec-title" id="hsOfferT">${esc(L(H.offerT, lg))}</h2>
<div class="hs-grid">${SERVICES(n).map(s => `<article class="hs-card"><span class="hs-ic">${svg(s[0])}</span><h3><a href="${esc(hrefFor(s[3], lg, s[4], base))}">${esc(L(s[1], lg))}</a></h3><p>${esc(L(s[2], lg))}</p></article>`).join('')}</div>
</section>
<section class="mep-wrap hs" aria-labelledby="hsWhyT">
<h2 class="home-sec-title" id="hsWhyT">${esc(L(H.whyT, lg))}</h2>
<div class="hs-why">${WHY.map(w => `<div class="hs-w"><span class="hs-ck">${svg('check')}</span><div><h3>${esc(L(w[0], lg))}</h3><p>${esc(L(w[1], lg))}</p></div></div>`).join('')}</div>
</section>
<section class="mep-wrap hs" id="numbers" aria-labelledby="hsNumT">
<h2 class="home-sec-title" id="hsNumT">${esc(L(H.numT, lg))}</h2>
<div class="hs-nums">${nums.map(x => `<div class="hs-n"><b data-n="${x[0]}">${fmt(x[0])}</b><span>${esc(L(x[1], lg))}</span></div>`).join('')}</div>
<p class="home-sec-sub">${esc(L(H.numNote(n), lg))} <a href="${lg === 'ar' ? base + 'csca/guide/about-platform/' : base + 'csca/guide/' + lg + '/about-platform/'}">${esc(L(T('التفاصيل', 'Details', '详情'), lg))}</a></p>
</section>`;
}
function blockB(lg, n) {
  return `<section class="mep-wrap hs" id="home-faq" aria-labelledby="hsFaqT">
<h2 class="home-sec-title" id="hsFaqT">${esc(L(H.faqT, lg))}</h2>
<div class="hs-faq">${FAQ(n).map(f => `<details class="mep-faq-item"><summary><h3>${esc(L(f[0], lg))}</h3></summary><p>${esc(L(f[1], lg))}</p></details>`).join('')}</div>
</section>
<section class="mep-wrap hs" id="channels" aria-labelledby="hsChT">
<h2 class="home-sec-title" id="hsChT">${esc(L(H.chT, lg))}</h2>
<p class="home-sec-sub">${esc(L(H.chSub, lg))}</p>
<div class="hs-ch">${CH.map(c => `<a class="hs-chl" href="${c[0]}" target="_blank" rel="noopener"><b>${esc(L(c[1], lg))}</b><span dir="ltr">${esc(c[2])}</span></a>`).join('')}</div>
</section>`;
}
const COUNTER = `<script>(function(){if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;var els=document.querySelectorAll('.hs-n b[data-n]');var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);var b=e.target,to=+b.getAttribute('data-n'),t0=performance.now();(function f(t){var p=Math.min(1,(t-t0)/900);b.textContent=Math.round(to*(1-Math.pow(1-p,3))).toLocaleString('en-US');if(p<1)requestAnimationFrame(f)})(t0)})},{threshold:.4});els.forEach(function(b){io.observe(b)})})();</script>`;

function faqLd(lg, n) {
  return { '@type': 'FAQPage', mainEntity: FAQ(n).map(f => ({ '@type': 'Question', name: f[0][lg], acceptedAnswer: { '@type': 'Answer', text: f[1][lg] } })) };
}

/* ---------- en / zh standalone pages ---------- */
function foreignPage(lg, n) {
  const HREF = { ar: 'ar', en: 'en', zh: 'zh-Hans' }, url = SITE + '/' + lg + '/';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': ['Organization', 'EducationalOrganization'], '@id': SITE + '/#org', name: 'Middle East Educational Platform', alternateName: ['مؤسسة الشرق الأوسط التعليمية', '中东教育平台', 'MEEP'], url: SITE + '/', logo: SITE + '/meep-emblem.png', sameAs: CH.slice(0, 2).map(c => c[0]) },
    { '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: 'Middle East Educational Platform', inLanguage: ['ar', 'en', 'zh-Hans'], publisher: { '@id': SITE + '/#org' } },
    { '@type': 'WebPage', '@id': url, url, name: H.title[lg], description: H.desc[lg], inLanguage: HREF[lg], isPartOf: { '@id': SITE + '/#site' } },
    faqLd(lg, n)] };
  const alt = `<link rel="alternate" hreflang="ar" href="${SITE}/">\n<link rel="alternate" hreflang="en" href="${SITE}/en/">\n<link rel="alternate" hreflang="zh-Hans" href="${SITE}/zh/">\n<link rel="alternate" hreflang="x-default" href="${SITE}/">`;
  return `<!doctype html>
<html lang="${HREF[lg]}" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(H.title[lg])}</title>
<meta name="description" content="${esc(H.desc[lg])}">
<link rel="canonical" href="${url}">
${alt}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Middle East Educational Platform">
<meta property="og:title" content="${esc(H.title[lg])}">
<meta property="og:description" content="${esc(H.desc[lg])}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/brand/og-cover.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${lg === 'en' ? 'Middle East Educational Platform — CSCA exam prep and scholarships' : '中东教育平台 — CSCA备考与奖学金'}">
<meta property="og:locale" content="${lg === 'en' ? 'en_US' : 'zh_CN'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#061127">
<link rel="icon" href="/assets/brand/logo-96.png" type="image/png">
<link rel="stylesheet" href="/fonts/fonts.css?v=20261211m">
<link rel="stylesheet" href="/csca/guide/guide.css?v=20261215c">
<link rel="stylesheet" href="/csca/guide/home.css?v=20261214a">
<link rel="stylesheet" href="/opportunities/home.css?v=20261227b">
<link rel="preload" as="image" href="/assets/lux/hero-pavilion.webp" fetchpriority="high">
<link rel="preload" as="image" href="/assets/lux/sch-cn.webp" fetchpriority="high">
<script>try{document.documentElement.setAttribute('data-theme',localStorage.getItem('mep-theme')==='light'?'light':'dark')}catch(e){document.documentElement.setAttribute('data-theme','dark')}</script>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body class="mh2 fx">
<header class="top"><div class="wrap"><a class="brand" href="/${lg}/"><img class="mk" src="/assets/brand/meep-mark.webp" alt="" width="54" height="54"><span class="bn"><b>${lg === 'en' ? 'Middle East<i></i>MEEP' : '中东<i></i>MEEP'}</b><small>${lg === 'en' ? 'Educational Platform' : '教育平台'}</small></span></a>
<nav class="langs" aria-label="Language"><a href="/" hreflang="ar" lang="ar">العربية</a><a href="/en/" hreflang="en" lang="en"${lg === 'en' ? ' aria-current="page"' : ''}>English</a><a href="/zh/" hreflang="zh-Hans" lang="zh-Hans"${lg === 'zh' ? ' aria-current="page"' : ''}>中文</a></nav></div></header>
<main>
${cards(lg, { majors: majorsCount() })}
<section class="mep-wrap hs" aria-label="${lg === 'en' ? 'About the platform' : '关于平台'}"><p class="mh-intro hs-intro">${esc(H.intro(n)[lg])}</p></section>
${blockA(lg, n, '/')}
${blockB(lg, n)}
</main>
<footer class="foot"><div class="wrap cols">
<div><b>Middle East Educational Platform</b><br>مؤسسة الشرق الأوسط التعليمية · MEEP<br><a href="/opportunities/about.html">About</a> · <a href="/opportunities/founder.html">Founder</a></div>
<div><a href="/csca/guide/${lg}/">CSCA Guide</a><br><a href="/csca/?lang=${lg}">CSCA Academy</a><br><a href="/privacy.html">Privacy</a> · <a href="/terms.html">Terms</a></div>
</div></footer>
${require('./bbar')(lg, 'home')}
<script src="/opportunities/home-ui.js?v=20261227b" defer></script>
${COUNTER}
</body>
</html>
`;
}

function run(write) {
  const n = numbers();
  const out = [];
  // Arabic index.html blocks
  const p = path.join(ROOT, 'index.html');
  let h = fs.readFileSync(p, 'utf8');
  const put = (tag, html) => {
    const re = new RegExp(`<!--home:${tag}-->[\\s\\S]*?<!--/home:${tag}-->`);
    if (!re.test(h)) throw new Error('marker home:' + tag + ' missing in index.html');
    h = h.replace(re, `<!--home:${tag}-->\n${html}\n<!--/home:${tag}-->`);
  };
  put('cards', cards('ar', { majors: majorsCount() }));
  put('a', blockA('ar', n, ''));
  put('b', blockB('ar', n) + '\n' + COUNTER);
  put('intro', `<section class="mep-wrap hs" aria-label="عن المنصة"><p class="mh-intro hs-intro">${esc(H.intro(n).ar)}</p></section>`);
  put('faqld', `<script type="application/ld+json">${JSON.stringify(Object.assign({ '@context': 'https://schema.org' }, faqLd('ar', n))).replace(/</g, '\\u003c')}</script>`);
  out.push(['index.html', h]);
  out.push(['en/index.html', foreignPage('en', n)]);
  out.push(['zh/index.html', foreignPage('zh', n)]);
  for (const [f, s] of out) { const fp = path.join(ROOT, f); write(fp, s); }
  return n;
}
module.exports = { run, H };
if (require.main === module) {
  const n = run((fp, s) => { fs.mkdirSync(path.dirname(fp), { recursive: true }); fs.writeFileSync(fp, s); });
  console.log('home:', JSON.stringify(n));
}
