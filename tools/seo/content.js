/* Hand-written, fact-checked prose for the public CSCA guide (csca/guide/).
   Numbers about the platform are NOT written here: they come from the live question bank
   (csca/js/bank/*.js) through build.js. Facts about the exam cite their source.
   Sources reviewed 2026-12-14:
   - Embassy of the PRC notice on the CSCA (CSC as organizer, subjects, fees, sessions, results)
     https://mn.china-embassy.gov.cn/eng/zytz/202510/t20251030_11743700.htm
   - Official site https://www.csca.cn/ and syllabus https://csca.cn/testprep/examsv
   - 2026–27 session dates as listed by cas.moe (secondary; to be confirmed on csca.cn). */
'use strict';
const T = (ar, en, zh) => ({ ar, en, zh });

const REVIEWED = '2026-12-14';
const SRC = {
  embassy: 'https://mn.china-embassy.gov.cn/eng/zytz/202510/t20251030_11743700.htm',
  official: 'https://www.csca.cn/',
  syllabus: 'https://csca.cn/testprep/examsv',
  dates: 'https://cas.moe/site/news/csca-exam-china-entrance-test-international-students'
};

const FOUNDER = require('../../csca/js/founder.js'); // the official names live there only
const ORG = {
  name: T('مؤسسة الشرق الأوسط التعليمية', 'Middle East Educational Platform', '中东教育平台'),
  short: 'MEEP',
  founder: T(FOUNDER.ar, FOUNDER.en, FOUNDER.en),
  url: 'https://middleeast.stream/',
  sameAs: [
    'https://t.me/mideast99',
    'https://whatsapp.com/channel/0029Vb9AeZJ4Crfb0EbrLQ0u'
  ],
  group: 'https://chat.whatsapp.com/CyLPHUCqurZAqID2xtsPwe'
};

const UI = {
  langName: T('العربية', 'English', '中文'),
  home: T('الرئيسية', 'Home', '首页'),
  guide: T('دليل CSCA', 'CSCA Guide', 'CSCA指南'),
  open: T('افتح في أكاديمية CSCA', 'Open in CSCA Academy', '在CSCA学院中打开'),
  startFree: T('ابدأ التدريب مجانًا', 'Start practising free', '免费开始练习'),
  updated: T('آخر تحديث للمحتوى', 'Content last updated', '内容更新日期'),
  dataUpdated: T('آخر تحديث لبنك الأسئلة', 'Question bank last updated', '题库更新日期'),
  answer: T('الإجابة والشرح', 'Answer & explanation', '答案与解析'),
  correct: T('الإجابة الصحيحة', 'Correct answer', '正确答案'),
  source: T('المصدر', 'Source', '来源'),
  sources: T('المصادر', 'Sources', '参考来源'),
  disclaimer: T('منصة تعليمية مستقلة، غير تابعة رسميًا للجهة المنظِّمة لاختبار CSCA (مجلس المنح الصيني CSC). تحقق دائمًا من المواعيد والرسوم في الموقع الرسمي csca.cn.',
    'An independent educational platform, not affiliated with the CSCA organizer (China Scholarship Council, CSC). Always confirm dates and fees on the official site csca.cn.',
    '本平台为独立教育平台，与CSCA主办方（国家留学基金管理委员会CSC）无隶属关系。考试日期与费用请以官网 csca.cn 为准。'),
  channels: T('قنواتنا الرسمية', 'Official channels', '官方频道'),
  telegram: T('قناة تيليجرام', 'Telegram channel', 'Telegram 频道'),
  waChannel: T('قناة واتساب', 'WhatsApp channel', 'WhatsApp 频道'),
  waGroup: T('مجموعة واتساب', 'WhatsApp group', 'WhatsApp 群组'),
  privacy: T('سياسة الخصوصية', 'Privacy policy', '隐私政策'),
  terms: T('شروط الاستخدام', 'Terms of use', '使用条款'),
  credits: T('حقوق الصور', 'Photo credits', '图片版权'),
  about: T('عن المؤسسة', 'About us', '关于我们'),
  founder: T('المؤسس', 'Founder', '创始人'),
  questions: T('سؤال', 'questions', '题'),
  lessons: T('درس', 'lessons', '课'),
  subject: T('المادة', 'Subject', '科目'),
  count: T('العدد', 'Count', '数量'),
  difficulty: T('الصعوبة', 'Difficulty', '难度'),
  diff: [T('سهل', 'Easy', '易'), T('متوسط', 'Medium', '中'), T('صعب', 'Hard', '难'), T('تحدٍّ', 'Challenge', '挑战')],
  term: T('المصطلح', 'Term', '术语'),
  pinyin: T('النطق (Pinyin)', 'Pinyin', '拼音'),
  kind: { recalled: T('أسئلة مسترجعة من الدورة', 'Recalled session paper', '考试回忆卷'),
    official: T('نموذج رسمي منشور', 'Official published paper', '官方公布试卷'),
    mock: T('اختبار تجريبي رسمي', 'Official mock test', '官方模拟卷'),
    book: T('تمارين الكتاب المنهجي', 'Textbook exercises', '教材习题'),
    trial: T('أسئلة تدريبية من إعداد المنصة', 'Platform-written practice', '平台原创练习题') },
  keyIdeas: T('أهم الأفكار', 'Key ideas', '要点'),
  practise: T('تدرّب على هذا الدرس', 'Practise this lesson', '练习本课'),
  sampleQ: T('أسئلة محلولة من اختبارات سابقة', 'Solved questions from past sessions', '历年真题精解'),
  sims: T('محاكاة تفاعلية', 'interactive simulations', '个交互实验'),
  week: T('الأسبوع', 'Week', '第几周'),
  focus: T('التركيز', 'Focus', '学习重点'),
  tasks: T('المهام', 'Tasks', '任务')
};

const SUBJ = {
  math: T('الرياضيات', 'Mathematics', '数学'),
  physics: T('الفيزياء', 'Physics', '物理'),
  chemistry: T('الكيمياء', 'Chemistry', '化学'),
  chinese: T('اللغة الصينية المهنية', 'Professional Chinese', '专业中文')
};

/* Exam format — from the embassy notice (SRC.embassy). */
const FORMAT = [
  { s: 'chinese', min: 90, n: 80, lang: T('الصينية فقط', 'Chinese only', '仅中文'), note: T('نسختان: صينية العلوم الإنسانية، وصينية العلوم والهندسة', 'Two versions: Humanities Chinese and STEM Chinese', '分文科中文与理科中文两种') },
  { s: 'math', min: 60, n: 48, lang: T('الصينية أو الإنجليزية', 'Chinese or English', '中文或英文'), note: T('مطلوبة لمعظم التخصصات', 'Required for most programmes', '多数专业要求') },
  { s: 'physics', min: 60, n: 48, lang: T('الصينية أو الإنجليزية', 'Chinese or English', '中文或英文'), note: T('اختيارية حسب التخصص', 'Optional, depends on the major', '依专业选考') },
  { s: 'chemistry', min: 60, n: 48, lang: T('الصينية أو الإنجليزية', 'Chinese or English', '中文或英文'), note: T('اختيارية حسب التخصص', 'Optional, depends on the major', '依专业选考') }
];

const WHAT = T(
  'اختبار CSCA (China Scholastic Competency Assessment — 来华留学本科入学学业水平测试) هو اختبار موحّد يقيس الجاهزية الأكاديمية والكفاءة في اللغة الصينية للطلاب الدوليين المتقدمين لمرحلة البكالوريوس في الجامعات الصينية. ينظّمه مجلس المنح الصيني (CSC) بالتعاون مع خبراء من الجامعات الصينية، وتستخدم الجامعات نتائجه مرجعًا في القبول والمنح، وتطّلع على ترتيبك المئيني بين جميع المتقدمين عالميًا. كل مادة تُصحَّح من 0 إلى 100.',
  'The CSCA (China Scholastic Competency Assessment, 来华留学本科入学学业水平测试) is a standardised test of academic readiness and Chinese proficiency for international students applying to bachelor\'s programmes at Chinese universities. It is organised by the China Scholarship Council (CSC) with experts from Chinese universities. Universities use the results as a reference for admission and scholarships and can see each applicant\'s percentile among all test-takers worldwide. Every subject is scored from 0 to 100.',
  'CSCA（来华留学本科入学学业水平测试，China Scholastic Competency Assessment）是面向申请来华攻读本科的国际学生的统一测试，考查学业准备程度和中文能力。考试由国家留学基金管理委员会（CSC）联合中国高校专家组织。高校将成绩作为录取和奖学金评审的参考，并可查看考生在全球考生中的百分位排名。各科满分100分。'
);

const WHO = T(
  'بحسب إعلان السفارة الصينية، يُطلب الاختبار من المتقدمين لبرامج البكالوريوس بدءًا من العام الدراسي 2026/2027، وسيصبح إلزاميًا لجميع المتقدمين لمرحلة البكالوريوس في الجامعات الصينية اعتبارًا من 2028. تحدد كل جامعة المواد المطلوبة لكل تخصص، لذا راجع متطلبات جامعتك.',
  'According to the Chinese embassy notice, bachelor\'s applicants are asked to take the test from the 2026/2027 academic year, and from 2028 it becomes required for all undergraduate applicants to Chinese universities. Each university decides which subjects each major needs, so check your target university\'s requirements.',
  '根据中国驻外使馆通知，自2026/2027学年起，申请来华本科学习须参加该测试；自2028年起，所有申请中国高校本科的国际学生均须参加。各高校自行确定各专业所需科目，请以目标院校要求为准。'
);

const FAQ = [
  [T('ما هو اختبار CSCA؟', 'What is the CSCA exam?', 'CSCA考试是什么？'), WHAT],
  [T('من ينظّم اختبار CSCA؟', 'Who organises the CSCA?', 'CSCA由谁主办？'),
    T('ينظّمه مجلس المنح الصيني (China Scholarship Council – CSC)، والتسجيل يتم فقط عبر الموقع الرسمي www.csca.cn.', 'The China Scholarship Council (CSC). Registration is only through the official site www.csca.cn.', '由国家留学基金管理委员会（CSC）主办，报名仅通过官网 www.csca.cn。')],
  [T('ما المواد التي يشملها الاختبار؟', 'Which subjects does the CSCA cover?', 'CSCA考哪些科目？'),
    T('أربع مواد: اللغة الصينية المهنية (نسخة العلوم الإنسانية أو نسخة العلوم والهندسة) 80 سؤالًا في 90 دقيقة، والرياضيات والفيزياء والكيمياء 48 سؤالًا في 60 دقيقة لكل مادة، وكلها اختيار من متعدد.', 'Four: Professional Chinese (Humanities or STEM version), 80 questions in 90 minutes; and Mathematics, Physics and Chemistry, 48 questions in 60 minutes each. All are multiple choice.', '共四科：专业中文（文科或理科版）80题90分钟；数学、物理、化学各48题60分钟，均为选择题。')],
  [T('هل يمكنني أداء الاختبار بالإنجليزية؟', 'Can I take the CSCA in English?', 'CSCA可以用英文考吗？'),
    T('نعم، الرياضيات والفيزياء والكيمياء متاحة بالصينية أو الإنجليزية. اختبار اللغة الصينية المهنية بالصينية فقط.', 'Yes. Mathematics, Physics and Chemistry are offered in Chinese or English. Professional Chinese is in Chinese only.', '可以。数学、物理、化学可选中文或英文作答，专业中文仅用中文。')],
  [T('ما المواد المطلوبة لتخصصي؟', 'Which subjects do I need for my major?', '我的专业需要考哪些科目？'),
    T('الرياضيات مطلوبة لمعظم المتقدمين. تخصصات العلوم والهندسة والزراعة والطب تطلب عادة الفيزياء أو الكيمياء على الأقل، والبرامج التي تُدرَّس بالصينية تطلب اختبار الصينية المهنية. القرار النهائي لكل جامعة.', 'Mathematics is required for most applicants. Science, engineering, agriculture and medicine usually require at least one of Physics or Chemistry, and Chinese-taught programmes require Professional Chinese. Each university has the final say.', '多数考生须考数学；理工农医类专业通常至少须选考物理或化学之一；中文授课项目须考专业中文。最终以各高校要求为准。')],
  [T('كم رسوم اختبار CSCA؟', 'How much does the CSCA cost?', 'CSCA报名费是多少？'),
    T('بحسب إعلان السفارة: 450 يوانًا لمادة واحدة، و700 يوان لمادتين أو أكثر. تأكد من الرسوم الحالية في csca.cn قبل الدفع.', 'Per the embassy notice: CNY 450 for one subject and CNY 700 for two or more. Confirm current fees on csca.cn before paying.', '据使馆通知：单科450元人民币，两科及以上700元。缴费前请在 csca.cn 确认最新费用。')],
  [T('متى يُعقد الاختبار؟', 'When is the CSCA held?', 'CSCA什么时候考？'),
    T('خمس دورات في السنة تقريبًا: يناير ومارس وأبريل ويونيو وديسمبر. المواعيد المعلنة لعام 2026–2027: 19–20 ديسمبر 2026، و23–24 يناير، و13–14 مارس، و24–25 أبريل، و26–27 يونيو 2027 (تحقق منها في الموقع الرسمي).', 'About five sessions a year: January, March, April, June and December. Listed 2026–27 dates: 19–20 Dec 2026, 23–24 Jan, 13–14 Mar, 24–25 Apr and 26–27 Jun 2027 (confirm on the official site).', '每年约五次：1月、3月、4月、6月和12月。2026–27年公布日期：2026年12月19–20日，2027年1月23–24日、3月13–14日、4月24–25日、6月26–27日（以官网为准）。')],
  [T('هل الاختبار من المنزل أم في مركز؟', 'Is the test online at home or at a centre?', '是居家在线考试还是考点考试？'),
    T('بدأ الاختبار عن بُعد من المنزل، وتُفتتح مراكز اختبار (حاسوبية أو ورقية) تدريجيًا في بعض الدول.', 'It started as a remote home-based online test, and test centres (computer- or paper-based) are being added gradually in some countries.', '最初为居家远程在线考试，部分国家正逐步开设机考或纸笔考点。')],
  [T('متى تظهر النتيجة؟', 'When are results released?', '多久出成绩？'),
    T('خلال 7 أيام عمل للاختبار الإلكتروني والحاسوبي، وخلال 14 يوم عمل للاختبار الورقي.', 'Within 7 working days for online and computer-based tests, and 14 working days for paper-based tests.', '在线考试和机考7个工作日内，纸笔考试14个工作日内公布。')],
  [T('كيف أستعد لاختبار CSCA مجانًا؟', 'How can I prepare for the CSCA for free?', '如何免费备考CSCA？'),
    T('ابدأ بخريطة المنهج، ثم ادرس دروس كل وحدة، وحلّ أسئلة الدورات السابقة المشروحة في بنك الأسئلة، وأدِّ اختبارات تجريبية بتوقيت حقيقي، وراجع أخطاءك. كل ذلك متاح مجانًا في أكاديمية CSCA على منصتنا بالعربية والإنجليزية والصينية.', 'Start with the syllabus map, study each unit\'s lessons, solve explained past-session questions in the question bank, take timed mock exams and review your mistakes. All of this is free in the CSCA Academy on our platform in Arabic, English and Chinese.', '先看大纲，再按单元学习课程，在题库中练习带解析的历年真题，进行计时模拟考试并复盘错题。以上内容均可在本平台CSCA学院免费使用，支持阿拉伯语、英语和中文。')]
];

const REG_STEPS = [
  T('تأكّد من المواد التي تطلبها جامعتك وتخصصك، ومن موعد الدورة وصيغة الاختبار (من المنزل أو في مركز).', 'Confirm which subjects your university and major require, and the session date and format (home-based or test centre).', '确认目标院校和专业所需科目、考试场次及形式（居家或考点）。'),
  T('جهّز وثيقة هوية سارية (جواز السفر)، وصورة شخصية رقمية، ووسيلة دفع.', 'Prepare a valid government ID (passport), a digital photo and a payment method.', '准备有效证件（护照）、电子证件照和支付方式。'),
  T('أنشئ حسابًا في الموقع الرسمي www.csca.cn (بريد إلكتروني واحد لكل متقدم).', 'Create an account on the official site www.csca.cn (one candidate per email).', '在官网 www.csca.cn 注册账号（一个邮箱对应一名考生）。'),
  T('سجّل في المواد واحجز الموعد وادفع إلكترونيًا. الوسائل المذكورة: بطاقات Visa وMastercard الصادرة خارج البر الصيني، وWeChat Pay، وAlipay.', 'Register for your subjects, book the session and pay online. Listed methods: Visa or Mastercard issued outside mainland China, WeChat Pay and Alipay.', '选择科目、预约场次并在线缴费。可用方式：中国大陆以外发行的Visa或万事达卡、微信支付、支付宝。'),
  T('جهّز جهازك وبيئة الاختبار إن كان من المنزل، واتبع تعليمات الموقع الرسمي في يوم الاختبار.', 'If testing from home, prepare your device and room, and follow the official instructions on test day.', '如居家考试，请提前准备设备与考试环境，考试当天按官网说明操作。'),
  T('استلم النتيجة (خلال 7 أيام عمل للإلكتروني) وأرفقها بطلبات القبول والمنح.', 'Receive your scores (within 7 working days online) and attach them to admission and scholarship applications.', '查收成绩（在线考试7个工作日内），并提交至录取与奖学金申请。')
];

const UNIS = {
  routes: [
    [T('منحة الحكومة الصينية (CSC) لمرحلة البكالوريوس', 'Chinese Government Scholarship (CSC) – bachelor\'s', '中国政府奖学金（本科）'),
      T('الرياضيات واللغة الصينية المهنية مطلوبتان، والفيزياء والكيمياء بحسب الجامعة والتخصص. الجامعات المشاركة تُعلن على منصة Campus China.', 'Mathematics and Professional Chinese are required; Physics and Chemistry depend on the university and major. Participating universities are announced on Campus China.', '须考数学和专业中文；物理、化学视院校和专业而定。参与院校见“留学中国”平台公布。')],
    [T('القبول الذاتي أو منح الجامعات', 'Self-funded or university scholarships', '自费或高校奖学金'),
      T('الرياضيات مطلوبة عادة، والصينية المهنية للبرامج التي تُدرَّس بالصينية، والفيزياء أو الكيمياء لتخصصات العلوم والهندسة والطب.', 'Mathematics is usually required, Professional Chinese for Chinese-taught programmes, and Physics or Chemistry for science, engineering and medicine.', '通常须考数学；中文授课项目须考专业中文；理工医类专业须考物理或化学。')]
  ],
  use: T('الجامعات تستخدم النتائج مرجعًا، وتضع كل جامعة معاييرها الخاصة، ويمكنها رؤية ترتيبك المئيني عالميًا. لا توجد «درجة نجاح» موحّدة معلنة، لذا اسأل الجامعة عن الحد الأدنى وعن قبول نتائج الدورات السابقة.',
    'Universities use the results as a reference and each sets its own criteria; they can see your global percentile. There is no single published "pass mark", so ask each university about its minimum and whether it accepts scores from earlier sessions.',
    '高校将成绩作为参考，各校自定标准，并可查看考生全球百分位。目前没有统一公布的“及格线”，请向目标院校确认最低要求及是否接受往期成绩。'),
  tips: T('ابحث عن الجامعات والتخصصات والمنح الصينية في دليل الجامعات على منصتنا، ثم طابق متطلبات كل جامعة مع المواد التي ستختبرها.',
    'Look up Chinese universities, majors and scholarships in our university explorer, then match each university\'s requirements with the subjects you will take.',
    '可在本平台“院校探索”中查询中国高校、专业与奖学金，并将各校要求与所考科目一一对应。')
};

const PLAN = {
  intro: T('خطة من 12 أسبوعًا مبنية على وحدات المنهج الفعلية في أكاديمية CSCA. خصّص ساعة إلى ساعتين يوميًا، وعدّل الترتيب حسب المواد التي تطلبها جامعتك.',
    'A 12-week plan built from the actual syllabus units in the CSCA Academy. Plan one to two hours a day and adjust the order to the subjects your university requires.',
    '基于CSCA学院实际大纲单元制定的12周计划。每天1–2小时，并根据目标院校要求的科目调整顺序。'),
  rules: [
    T('ادرس الدرس أولًا ثم حل 15–20 سؤالًا من نفس الموضوع في بنك الأسئلة.', 'Study the lesson first, then solve 15–20 bank questions on the same topic.', '先学课程，再做同一知识点的15–20道题。'),
    T('راجع كل خطأ في قائمة «أخطائي» قبل الانتقال إلى وحدة جديدة.', 'Review every mistake in your "My mistakes" list before moving to a new unit.', '进入新单元前，复盘“错题本”中的每道错题。'),
    T('من الأسبوع التاسع: اختبار تجريبي كامل بتوقيت حقيقي أسبوعيًا لكل مادة.', 'From week 9: one full timed mock exam per subject every week.', '第9周起：每科每周一次完整计时模拟考试。'),
    T('تعلّم المصطلحات العلمية بالصينية والإنجليزية من المعجم، لأن الاختبار لا يُقدَّم بالعربية.', 'Learn the scientific terms in Chinese and English from the glossary, because the test is not offered in Arabic.', '通过术语表掌握中英文科学术语，因为考试不提供阿拉伯语。')
  ],
  final: T('الأسبوعان 11–12: اختبارات تجريبية كاملة، ومراجعة الأخطاء، وأسئلة الدورات الأخيرة، والتأكد من الجهاز وبيئة الاختبار.', 'Weeks 11–12: full mock exams, mistake review, the most recent session papers, and a device and room check.', '第11–12周：完整模拟考试、错题复盘、近期真题，并检查设备与考试环境。')
};

/* Page meta. {n} placeholders are filled with live numbers by build.js. */
const PAGES = {
  index: {
    title: T('دليل اختبار CSCA الصيني 2027 — التحضير الشامل مجانًا', 'CSCA Exam Preparation Guide 2027 – China Scholastic Competency Assessment', 'CSCA考试备考指南2027（来华留学本科入学学业水平测试）'),
    h1: T('دليل اختبار CSCA الشامل', 'The complete CSCA exam guide', 'CSCA考试全面指南'),
    desc: T('كل ما تحتاجه عن اختبار القبول الجامعي الصيني CSCA: المواد والصيغة والتسجيل، مع بنك أسئلة من {total} سؤالًا محلولًا واختبارات تجريبية بالعربية والإنجليزية والصينية.',
      'Everything about the CSCA (China Scholastic Competency Assessment): subjects, format, registration, plus a free bank of {total} solved questions and mock exams in English, Arabic and Chinese.',
      'CSCA考试全攻略：科目、题型、报名，以及{total}道带解析的免费题库和模拟考试，支持中文、英文和阿拉伯语。')
  },
  mathematics: {
    title: T('رياضيات CSCA — المنهج والدروس وأسئلة محلولة', 'CSCA Mathematics – Syllabus, Lessons & Solved Questions', 'CSCA数学：考试大纲、课程与真题解析'),
    h1: T('رياضيات CSCA', 'CSCA Mathematics', 'CSCA数学'),
    desc: T('شرح منهج الرياضيات في اختبار CSCA: {lessons} درسًا في {units} وحدات و{q} سؤالًا محلولًا ونماذج امتحانات سابقة.', 'CSCA Mathematics explained: {lessons} lessons in {units} units, {q} solved practice questions and past-session papers.', 'CSCA数学备考：{units}个单元{lessons}节课，{q}道带解析练习题及历年真题。')
  },
  physics: {
    title: T('فيزياء CSCA — المنهج والدروس وأسئلة محلولة', 'CSCA Physics – Syllabus, Lessons & Solved Questions', 'CSCA物理：考试大纲、课程与真题解析'),
    h1: T('فيزياء CSCA', 'CSCA Physics', 'CSCA物理'),
    desc: T('شرح منهج الفيزياء في اختبار CSCA: {lessons} درسًا في {units} وحدات و{q} سؤالًا محلولًا ومحاكاة تفاعلية.', 'CSCA Physics explained: {lessons} lessons in {units} units, {q} solved questions and interactive simulations.', 'CSCA物理备考：{units}个单元{lessons}节课，{q}道带解析题及交互实验。')
  },
  chemistry: {
    title: T('كيمياء CSCA — المنهج والدروس وأسئلة محلولة', 'CSCA Chemistry – Syllabus, Lessons & Solved Questions', 'CSCA化学：考试大纲、课程与真题解析'),
    h1: T('كيمياء CSCA', 'CSCA Chemistry', 'CSCA化学'),
    desc: T('شرح منهج الكيمياء في اختبار CSCA: {lessons} درسًا في {units} وحدات و{q} سؤالًا محلولًا من دورات سابقة.', 'CSCA Chemistry explained: {lessons} lessons in {units} units and {q} solved questions from past sessions.', 'CSCA化学备考：{units}个单元{lessons}节课，{q}道历年真题解析。')
  },
  chinese: {
    title: T('اللغة الصينية المهنية في CSCA — الدروس والأسئلة', 'CSCA Professional Chinese – Lessons & Practice Questions', 'CSCA专业中文：课程与练习题'),
    h1: T('اللغة الصينية المهنية في CSCA', 'CSCA Professional Chinese', 'CSCA专业中文'),
    desc: T('التحضير لاختبار الصينية المهنية في CSCA: {lessons} درسًا و{q} سؤالًا محلولًا مع الترجمة والشرح.', 'Prepare for CSCA Professional Chinese: {lessons} lessons and {q} solved questions with translations and explanations.', 'CSCA专业中文备考：{lessons}节课，{q}道附翻译与解析的练习题。')
  },
  'mock-exams': {
    title: T('نماذج امتحانات CSCA والاختبارات التجريبية بتوقيت حقيقي', 'CSCA Mock Exams – Timed Practice Tests & Past Papers', 'CSCA模拟考试：计时模考与历年真题'),
    h1: T('الاختبارات التجريبية ونماذج امتحانات CSCA', 'CSCA mock exams and past papers', 'CSCA模拟考试与历年真题'),
    desc: T('{papers} نموذجًا من دورات CSCA السابقة والاختبارات الرسمية التجريبية، بتوقيت الاختبار الحقيقي وتصحيح فوري وشرح لكل سؤال.', '{papers} CSCA past-session papers and official mock tests with real exam timing, instant marking and an explanation for every question.', '{papers}套CSCA历年真题与官方模拟卷，真实计时、即时评分、逐题解析。')
  },
  'question-bank': {
    title: T('بنك أسئلة CSCA — {total} سؤالًا محلولًا مجانًا', 'CSCA Question Bank – {total} Practice Questions with Solutions', 'CSCA题库：{total}道带解析练习题'),
    h1: T('بنك أسئلة CSCA', 'CSCA question bank', 'CSCA题库'),
    desc: T('بنك أسئلة CSCA: {total} سؤالًا في الرياضيات والفيزياء والكيمياء والصينية، كلها مع شرح، مقسّمة حسب الموضوع والصعوبة.', 'CSCA question bank: {total} questions in Mathematics, Physics, Chemistry and Chinese, all with explanations, sorted by topic and difficulty.', 'CSCA题库：数学、物理、化学、中文共{total}道题，全部附解析，按知识点和难度分类。')
  },
  'solved-questions': {
    title: T('أسئلة CSCA محلولة بالشرح — نماذج من الدورات السابقة', 'CSCA Sample Questions with Worked Solutions', 'CSCA真题精解：例题与详细解析'),
    h1: T('نماذج أسئلة CSCA المحلولة', 'CSCA solved sample questions', 'CSCA例题精解'),
    desc: T('أسئلة حقيقية من دورات CSCA السابقة في الرياضيات والفيزياء والكيمياء والصينية، مع الإجابة الصحيحة والشرح خطوة بخطوة.', 'Real questions from past CSCA sessions in Mathematics, Physics, Chemistry and Chinese, with the correct answer and a step-by-step explanation.', 'CSCA历年数学、物理、化学、中文真题，附正确答案与分步解析。')
  },
  syllabus: {
    title: T('منهج اختبار CSCA الرسمي — خريطة المواد والوحدات', 'CSCA Syllabus – Official Subject and Unit Map', 'CSCA考试大纲：科目与单元总览'),
    h1: T('منهج اختبار CSCA', 'CSCA syllabus map', 'CSCA考试大纲'),
    desc: T('خريطة منهج CSCA: {units} وحدة و{lessons} درسًا في الرياضيات والفيزياء والكيمياء والصينية المهنية، مرتبة حسب المنهج الرسمي.', 'CSCA syllabus map: {units} units and {lessons} lessons across Mathematics, Physics, Chemistry and Professional Chinese, following the official syllabus.', 'CSCA大纲总览：数学、物理、化学、专业中文共{units}个单元、{lessons}节课，依照官方大纲编排。')
  },
  glossary: {
    title: T('معجم مصطلحات CSCA العلمية — عربي إنجليزي صيني', 'CSCA Science Glossary – Arabic, English, Chinese with Pinyin', 'CSCA科学术语表：中英阿对照（附拼音）'),
    h1: T('المعجم العلمي متعدد اللغات', 'Multilingual science glossary', '多语种科学术语表'),
    desc: T('{terms} مصطلحًا في الرياضيات والفيزياء والكيمياء بالعربية والإنجليزية والصينية مع النطق، للتحضير لاختبار CSCA.', '{terms} Mathematics, Physics and Chemistry terms in Arabic, English and Chinese with pinyin, for CSCA preparation.', '{terms}个数学、物理、化学术语，中英阿三语对照并附拼音，助力CSCA备考。')
  },
  faq: {
    title: T('الأسئلة الشائعة عن اختبار CSCA', 'CSCA Exam FAQ – Subjects, Fees, Dates, Results', 'CSCA考试常见问题：科目、费用、日期、成绩'),
    h1: T('الأسئلة الشائعة عن CSCA', 'CSCA frequently asked questions', 'CSCA常见问题'),
    desc: T('إجابات موثّقة عن اختبار CSCA: المواد، اللغة، الرسوم، المواعيد، النتائج، والمواد المطلوبة لكل تخصص.', 'Sourced answers about the CSCA: subjects, language, fees, dates, results and which subjects each major needs.', '关于CSCA的权威解答：科目、语言、费用、日期、成绩及各专业科目要求。')
  },
  'study-plan': {
    title: T('خطة التحضير لاختبار CSCA في 12 أسبوعًا', 'CSCA Study Guide 2027 – 12-Week Study Plan', 'CSCA备考计划：12周学习安排'),
    h1: T('خطة التحضير لاختبار CSCA', 'CSCA 12-week study plan', 'CSCA 12周备考计划'),
    desc: T('خطة دراسية من 12 أسبوعًا لاختبار CSCA مبنية على وحدات المنهج، مع الدروس والتدريب والاختبارات التجريبية.', 'A 12-week CSCA study plan built on the syllabus units, with lessons, practice and mock exams.', '基于大纲单元的CSCA 12周备考计划，涵盖课程、练习和模拟考试。')
  },
  registration: {
    title: T('طريقة التسجيل في اختبار CSCA خطوة بخطوة', 'How to Register for the CSCA Exam – Step by Step', 'CSCA考试报名流程详解'),
    h1: T('شرح التسجيل في اختبار CSCA', 'How to register for the CSCA', 'CSCA报名指南'),
    desc: T('خطوات التسجيل في اختبار CSCA عبر الموقع الرسمي csca.cn: المستندات، الرسوم، طرق الدفع، المواعيد، والنتائج.', 'Steps to register for the CSCA on the official site csca.cn: documents, fees, payment methods, dates and results.', '通过官网csca.cn报名CSCA的步骤：材料、费用、支付方式、日期与成绩。')
  },
  universities: {
    title: T('الجامعات الصينية ومتطلبات اختبار CSCA', 'Chinese Universities and CSCA Requirements', '中国高校与CSCA成绩要求'),
    h1: T('الجامعات الصينية ومتطلبات CSCA', 'Chinese universities and CSCA requirements', '中国高校的CSCA要求'),
    desc: T('كيف تستخدم الجامعات الصينية نتائج CSCA، والمواد المطلوبة لمنحة الحكومة الصينية وللقبول الذاتي، وكيف تختار جامعتك.', 'How Chinese universities use CSCA results, which subjects the Chinese Government Scholarship and self-funded routes need, and how to choose a university.', '中国高校如何使用CSCA成绩、中国政府奖学金与自费申请所需科目，以及如何选择院校。')
  },
  'common-mistakes': {
    title: T('الأخطاء الشائعة في اختبار CSCA وكيف تتجنبها', 'Common CSCA Mistakes and How to Avoid Them', 'CSCA常见错误与避坑指南'),
    h1: T('الأخطاء الشائعة في اختبار CSCA', 'Common mistakes in the CSCA', 'CSCA常见错误'),
    desc: T('{n} فخًّا شائعًا في الرياضيات والفيزياء والكيمياء والصينية في CSCA، مع نصيحة عملية لكل درس.', '{n} common traps in CSCA Mathematics, Physics, Chemistry and Chinese, with a practical tip for every lesson.', 'CSCA数学、物理、化学、中文共{n}个常见易错点，每节课附实用提示。')
  },
  'free-practice': {
    title: T('نماذج CSCA مجانية للتدريب مع مفتاح الإجابات', 'Free CSCA Practice Tests with Answer Key', 'CSCA免费练习卷（附答案）'),
    h1: T('نماذج تدريب مجانية لاختبار CSCA', 'Free CSCA practice sets', 'CSCA免费练习卷'),
    desc: T('أوراق تدريب مجانية من أسئلة دورات CSCA الحقيقية: 10 أسئلة لكل مادة، ومفتاح الإجابات في النهاية، وبدون تسجيل.', 'Free practice sets built from real CSCA session questions: 10 per subject, answer key at the end, no sign-up needed.', '取自CSCA真实考试的免费练习卷：每科10题，文末附答案，无需注册。')
  },
  'about-platform': {
    title: T('إمكانيات منصة الشرق الأوسط للتحضير لـ CSCA بالأرقام', 'Middle East Educational Platform for CSCA – Features in Numbers', '中东教育平台CSCA备考功能与数据'),
    h1: T('ما الذي تقدمه المنصة للتحضير لـ CSCA', 'What the platform offers for CSCA preparation', '平台CSCA备考功能一览'),
    desc: T('أرقام موثقة تُحسب تلقائيًا: {total} سؤالًا مع شرح، {papers} نموذجًا، {lessons} درسًا، {sims} محاكاة، مساعد ذكي يعمل على جهازك، وثلاث لغات.', 'Verified, automatically computed numbers: {total} explained questions, {papers} papers, {lessons} lessons, {sims} simulations, an on-device AI study assistant and three languages.', '自动统计的真实数据：{total}道解析题、{papers}套试卷、{lessons}节课、{sims}个交互实验、端侧AI学习助手，支持三种语言。')
  }
};

const NAV = ['index', 'mathematics', 'physics', 'chemistry', 'chinese', 'question-bank', 'mock-exams', 'solved-questions', 'syllabus', 'study-plan', 'registration', 'universities', 'glossary', 'common-mistakes', 'free-practice', 'faq', 'about-platform'];
const NAVL = {
  index: T('الدليل', 'Guide', '指南'), mathematics: SUBJ.math, physics: SUBJ.physics, chemistry: SUBJ.chemistry, chinese: T('الصينية', 'Chinese', '中文'),
  'question-bank': T('بنك الأسئلة', 'Question bank', '题库'), 'mock-exams': T('الاختبارات التجريبية', 'Mock exams', '模拟考试'),
  'solved-questions': T('أسئلة محلولة', 'Solved questions', '真题解析'), syllabus: T('المنهج', 'Syllabus', '大纲'),
  'study-plan': T('خطة التحضير', 'Study plan', '备考计划'), registration: T('التسجيل', 'Registration', '报名'),
  universities: T('الجامعات', 'Universities', '高校'), glossary: T('المعجم', 'Glossary', '术语表'), 'common-mistakes': T('الأخطاء الشائعة', 'Common mistakes', '常见错误'), 'free-practice': T('نماذج مجانية', 'Free practice', '免费练习卷'), 'about-platform': T('عن المنصة بالأرقام', 'Platform in numbers', '平台数据'), faq: T('الأسئلة الشائعة', 'FAQ', '常见问题')
};

module.exports = { T, REVIEWED, SRC, ORG, UI, SUBJ, FORMAT, WHAT, WHO, FAQ, REG_STEPS, UNIS, PLAN, PAGES, NAV, NAVL };
