/* CSCA Academic Academy — public landing page.
   html(lang, n) is pure (no DOM): tools/csca/build.js runs it at build time to put the Arabic page
   straight into index.html (fast first paint), and the app runs it for English and Chinese.
   n = the real content counts from the build manifest. */
(function () {
  'use strict';
  const FD = window.MEEP_FOUNDER;
  const X = {
    ar: {
      dir: 'rtl', brand: FD.academy.ar, brandSub: FD.motto.ar,
      nav: [['#subjects', 'المواد'], ['#features', 'المميزات'], ['#lab', 'المختبر'], ['#faq', 'الأسئلة الشائعة']], signin: 'تسجيل الدخول',
      eyebrow: FD.academy.en, h1: 'أتقن الفكرة، واستعد لأي سؤال.', h2: 'أكاديمية الشرق الأوسط للتحضير لاختبار CSCA',
      lead: 'دروس منظّمة حسب المنهج، وبنك أسئلة محلولة من اختبارات سابقة، ومحاكي اختبار حاسوبي، وتدريب يتكيّف مع مستواك — بالعربية والإنجليزية والصينية.',
      start: 'ابدأ مجانًا', place: 'اختبر مستواك', explore: 'استكشف الأكاديمية', upload: 'ارفع سؤالك', mock: 'ابدأ اختبارًا تجريبيًا', cont: 'متابعة آخر درس',
      cd: 'موعد اختبارك', cdSet: 'حدّد تاريخ اختبارك لنعدّ لك الأيام المتبقية', cdLeft: 'يومًا متبقيًا', cdToday: 'اختبارك اليوم — بالتوفيق', cdPast: 'مرّ موعد الاختبار — حدّد الموعد القادم',
      stats: [['total', 'سؤالًا محلولًا بالشرح'], ['exam', 'سؤالًا من اختبارات وكتب سابقة'], ['concepts', 'فكرة أساسية مصنّفة'], ['docs', 'دورات اختبار سابقة موثّقة'], ['lessons', 'درسًا حسب المنهج'], ['sims', 'تجربة تفاعلية'], ['words', 'مصطلحًا بثلاث لغات']],
      statsNote: 'أرقام محسوبة تلقائيًا من محتوى الأكاديمية نفسه.',
      subjH: 'المواد الدراسية', subjP: 'كل مادة مسار كامل: مادة ← فصل ← درس ← تدريب ← تقييم.',
      subj: { math: ['الرياضيات', 'إلزامية لجميع التخصصات'], physics: ['الفيزياء', 'للتخصصات العلمية والهندسية'], chemistry: ['الكيمياء', 'للتخصصات العلمية والطبية'], chinese: ['اللغة الصينية', 'الصينية المهنية للعلوم والآداب'] },
      fmt: { math: '٤٨ سؤالًا · ٦٠ دقيقة', physics: '٤٨ سؤالًا · ٦٠ دقيقة', chemistry: '٤٨ سؤالًا · ٦٠ دقيقة', chinese: '٨٠ سؤالًا · ٩٠ دقيقة' },
      lessons: 'درسًا', questions: 'سؤالًا', go: 'ادخل المادة',
      labH: 'المختبر العلمي الافتراضي', labP: 'غيّر القيم وشاهد القانون يعمل أمامك: حركة، دوائر، دوال، جزيئات.', labGo: 'افتح المختبر',
      labs: [['projectile', 'حركة المقذوفات'], ['circuit', 'الدوائر الكهربائية'], ['grapher', 'رسم الدوال'], ['molecule', 'أشكال الجزيئات']],
      fdH: 'مؤسس الأكاديمية', fdP: 'تعرّف على المؤسس ورؤية الأكاديمية وأهدافها.', fdGo: 'صفحة المؤسس',
      featH: 'لماذا أكاديمية الشرق الأوسط؟',
      feats: [
        ['route', 'تدريب يتكيّف مع مستواك', 'يحلّل إجاباتك وسرعتك ويختار السؤال التالي من أضعف مواضيعك، ويخبرك بسبب كل اختيار.'],
        ['timer', 'محاكي الاختبار الحاسوبي', 'مؤقّت ولوحة أسئلة وتعليم للمراجعة وحفظ تلقائي، وتسليم عند انتهاء الوقت.'],
        ['chart', 'تقرير أداء مفصّل', 'درجتك وأداؤك في كل فصل وموضوع، والمواضيع التي أضاعت درجاتك، وروابط لدروسها.'],
        ['notebook', 'دفتر الأخطاء والمراجعة المتباعدة', 'كل خطأ يُحفظ ويعود إليك بعد يوم ثم ٣ ثم ٧ ثم ١٤ ثم ٣٠ يومًا حتى تتقنه.'],
        ['globe', 'ثلاث لغات', 'كل درس وسؤال بالعربية والإنجليزية والصينية، مع النص الأصلي لأسئلة الاختبارات.'],
        ['calendar', 'خطة دراسة شخصية', 'خطط لـ ٧ و١٤ و٣٠ و٦٠ و٩٠ يومًا تتعدّل حسب أدائك والأيام المتبقية.'],
        ['lab', 'تجارب تفاعلية', 'محاكاة للقوانين الفيزيائية والدوال والمتجهات والكيمياء داخل الدروس.'],
        ['download', 'سريعة وتعمل دون إنترنت', 'لا تعتمد على خدمات Google، وتستطيع تنزيل مادة كاملة للدراسة دون اتصال.']
      ],
      howH: 'كيف تبدأ؟', how: [['اختبر مستواك', 'اختبار قصير لكل مادة يحدّد نقطة البداية.'], ['اتبع خطتك', 'مهام يومية واضحة: دروس، تدريب، ومراجعة.'], ['قِس تقدّمك', 'اختبارات تجريبية كاملة وتقرير بعد كل واحد.']],
      faqH: 'الأسئلة الشائعة',
      faq: [
        ['هل الأكاديمية تابعة للجهة المنظّمة لاختبار CSCA؟', 'لا. أكاديمية الشرق الأوسط منصة تعليمية مستقلة تتبع المنهج المنشور للاختبار. للمعلومات الرسمية والتسجيل ارجع إلى الموقع الرسمي للاختبار.'],
        ['هل الدراسة مجانية؟', 'الدروس وبنك الأسئلة والاختبارات التجريبية والتدريب الذكي ودفتر الأخطاء مجانية. الدورات المسجّلة بالفيديو اختيارية ومدفوعة.'],
        ['من أين جاءت الأسئلة؟', 'جزء منها من اختبارات سابقة وكتب مقرّرة، وعليه مصدره وتاريخه، والباقي أسئلة تدريبية من إعداد المنصة، وتُعرض دائمًا مميَّزة عن أسئلة الاختبارات.'],
        ['كيف تُحسب الدرجة المتوقعة؟', 'هي تقدير تقريبي من إجاباتك الأخيرة وصعوبة الأسئلة وحجم العيّنة، ويظهر معها هامش الخطأ. ليست درجة رسمية ولا مضمونة.'],
        ['هل أحتاج إلى حساب؟', 'لا. يمكنك البدء فورًا ويُحفظ تقدمك على جهازك. الحساب يحفظه على كل أجهزتك.'],
        ['هل تعمل المنصة من داخل الصين وبدون إنترنت؟', 'لا تعتمد على خطوط أو خدمات Google، والدخول بالبريد الإلكتروني متاح، ويمكنك تنزيل أي مادة للدراسة دون اتصال.']
      ],
      foot: { links: 'روابط المنصة', home: 'منصة الشرق الأوسط', opp: 'المنح والفرص', guide: 'دليل اختبار CSCA', tg: 'قناة تليجرام', official: 'الموقع الرسمي للاختبار', credits: 'حقوق الصور', rights: 'جميع الحقوق محفوظة', disc: 'منصة تعليمية مستقلة، غير تابعة رسميًا للجهة المنظّمة لاختبار CSCA.', design: FD.say('founder', 'ar') }
    },
    en: {
      dir: 'ltr', brand: FD.academy.en, brandSub: FD.motto.en,
      nav: [['#subjects', 'Subjects'], ['#features', 'Features'], ['#lab', 'Lab'], ['#faq', 'FAQ']], signin: 'Sign in',
      eyebrow: FD.academy.ar, h1: 'Master the concept. Be ready for any question.', h2: 'Middle East CSCA Academy — preparation for the CSCA exam',
      lead: 'Lessons that follow the syllabus, a bank of solved past-exam questions, a computer-based exam simulator and practice that adapts to your level — in Arabic, English and Chinese.',
      start: 'Start free', place: 'Test your level', explore: 'Explore the academy', upload: 'Upload your question', mock: 'Take a mock exam', cont: 'Continue last lesson',
      cd: 'Your exam date', cdSet: 'Set your exam date and we will count the days for you', cdLeft: 'days to go', cdToday: 'Your exam is today — good luck', cdPast: 'That date has passed — set your next one',
      stats: [['total', 'solved questions with explanations'], ['exam', 'from past exams and textbooks'], ['concepts', 'classified concepts'], ['docs', 'documented past sittings'], ['lessons', 'syllabus lessons'], ['sims', 'interactive experiments'], ['words', 'terms in three languages']],
      statsNote: 'Counted automatically from the academy’s own content.',
      subjH: 'Subjects', subjP: 'Every subject is a full path: subject → chapter → lesson → practice → assessment.',
      subj: { math: ['Mathematics', 'Required for all majors'], physics: ['Physics', 'For science and engineering'], chemistry: ['Chemistry', 'For science and medicine'], chinese: ['Chinese', 'Professional Chinese, sciences and humanities'] },
      fmt: { math: '48 questions · 60 min', physics: '48 questions · 60 min', chemistry: '48 questions · 60 min', chinese: '80 questions · 90 min' },
      lessons: 'lessons', questions: 'questions', go: 'Open subject',
      labH: 'Virtual Science Lab', labP: 'Change the values and watch the law at work: motion, circuits, functions, molecules.', labGo: 'Open the lab',
      labs: [['projectile', 'Projectile motion'], ['circuit', 'Electric circuits'], ['grapher', 'Graphing functions'], ['molecule', 'Molecular shapes']],
      fdH: 'The founder', fdP: 'Meet the founder and read the academy’s vision and goals.', fdGo: 'Founder page',
      featH: 'Why this academy?',
      feats: [
        ['route', 'Practice that adapts to you', 'It reads your answers and pace, picks the next question from your weakest topics and tells you why.'],
        ['timer', 'Computer-based exam simulator', 'Timer, question palette, flag for review, autosave and automatic submission when time runs out.'],
        ['chart', 'Detailed score report', 'Your score by chapter and topic, the topics that cost you marks, and links to their lessons.'],
        ['notebook', 'Mistake notebook with spaced review', 'Every mistake returns after 1, 3, 7, 14 and 30 days until you master it.'],
        ['globe', 'Three languages', 'Every lesson and question in Arabic, English and Chinese, with the original text of exam questions.'],
        ['calendar', 'Personal study plan', '7, 14, 30, 60 and 90-day plans that adjust to your results and the days left.'],
        ['lab', 'Interactive experiments', 'Simulations of physics laws, functions, vectors and chemistry inside the lessons.'],
        ['download', 'Fast, and works offline', 'No dependence on Google services; download a whole subject to study without a connection.']
      ],
      howH: 'How it works', how: [['Find your level', 'A short test per subject sets your starting point.'], ['Follow your plan', 'Clear daily tasks: lessons, practice and review.'], ['Measure progress', 'Full mock exams with a report after each one.']],
      faqH: 'Frequently asked questions',
      faq: [
        ['Is the academy part of the CSCA organisers?', 'No. Middle East CSCA Academy is an independent education platform that follows the published syllabus. For official information and registration, use the official exam website.'],
        ['Is it free?', 'Lessons, the question bank, mock exams, adaptive practice and the mistake notebook are free. Recorded video courses are optional and paid.'],
        ['Where do the questions come from?', 'Some are from past exams and set textbooks and carry their source and date; the rest are practice questions written by the platform and are always labelled as such.'],
        ['How is the predicted score worked out?', 'It is a rough estimate from your recent answers, question difficulty and sample size, shown with its margin of error. It is not an official or guaranteed score.'],
        ['Do I need an account?', 'No. Start at once and your progress stays on this device. An account keeps it on all your devices.'],
        ['Does it work in China and offline?', 'It does not depend on Google fonts or services, email sign-in is available, and you can download any subject to study offline.']
      ],
      foot: { links: 'Platform links', home: 'Middle East Platform', opp: 'Scholarships', guide: 'CSCA exam guide', tg: 'Telegram channel', official: 'Official exam website', credits: 'Photo credits', rights: 'All rights reserved', disc: 'An independent education platform, not officially affiliated with the CSCA organisers.', design: FD.say('founded', 'en') }
    },
    zh: {
      dir: 'ltr', brand: FD.academy.zh, brandSub: FD.motto.zh,
      nav: [['#subjects', '科目'], ['#features', '特色'], ['#lab', '实验室'], ['#faq', '常见问题']], signin: '登录',
      eyebrow: FD.academy.en, h1: '掌握考点，从容应对每一道题。', h2: '中东 CSCA 学院 · CSCA 考试备考',
      lead: '按大纲编排的课程、含解析的历年真题题库、机考模拟器，以及根据你的水平自适应的练习——支持阿拉伯语、英语和中文。',
      start: '免费开始', place: '测试水平', explore: '浏览学院', upload: '上传题目', mock: '开始模拟考试', cont: '继续上次的课',
      cd: '你的考试日期', cdSet: '设置考试日期，我们为你倒计时', cdLeft: '天', cdToday: '今天考试，祝你顺利', cdPast: '该日期已过，请设置下一次考试',
      stats: [['total', '道含解析的题目'], ['exam', '道来自历年考试与教材'], ['concepts', '个已归类考点'], ['docs', '次有据可查的历年考试'], ['lessons', '节大纲课程'], ['sims', '个互动实验'], ['words', '个三语术语']],
      statsNote: '数据由学院内容自动统计。',
      subjH: '科目', subjP: '每个科目都是完整路径：科目 → 章节 → 课程 → 练习 → 测评。',
      subj: { math: ['数学', '所有专业必考'], physics: ['物理', '理工类专业'], chemistry: ['化学', '理科与医学类专业'], chinese: ['中文', '专业中文（理科与文科）'] },
      fmt: { math: '48 题 · 60 分钟', physics: '48 题 · 60 分钟', chemistry: '48 题 · 60 分钟', chinese: '80 题 · 90 分钟' },
      lessons: '节课', questions: '道题', go: '进入科目',
      labH: '虚拟科学实验室', labP: '改变数值，观察规律：运动、电路、函数、分子。', labGo: '打开实验室',
      labs: [['projectile', '抛体运动'], ['circuit', '电路'], ['grapher', '函数图像'], ['molecule', '分子构型']],
      fdH: '学院创始人', fdP: '了解创始人以及学院的愿景与目标。', fdGo: '创始人页面',
      featH: '为什么选择中东学院？',
      feats: [
        ['route', '自适应练习', '分析你的答案和速度，从最弱的主题中挑选下一题，并说明原因。'],
        ['timer', '机考模拟器', '计时、题号面板、标记复查、自动保存，时间到自动交卷。'],
        ['chart', '详细成绩报告', '按章节和主题的得分、失分最多的主题以及对应课程链接。'],
        ['notebook', '错题本与间隔复习', '每道错题在 1、3、7、14、30 天后再次出现，直到掌握。'],
        ['globe', '三种语言', '每节课和每道题都有阿拉伯语、英语和中文，并保留真题原文。'],
        ['calendar', '个人学习计划', '7、14、30、60、90 天计划，随成绩和剩余天数调整。'],
        ['lab', '互动实验', '课程中的物理规律、函数、向量和化学模拟。'],
        ['download', '快速且可离线', '不依赖 Google 服务；可下载整个科目离线学习。']
      ],
      howH: '如何开始', how: [['测出水平', '每科一个简短测试，确定起点。'], ['按计划学习', '清晰的每日任务：课程、练习、复习。'], ['衡量进步', '完整模考，每次都有报告。']],
      faqH: '常见问题',
      faq: [
        ['学院隶属于 CSCA 主办方吗？', '不。中东 CSCA 学院是遵循公开大纲的独立教育平台。官方信息和报名请访问考试官网。'],
        ['免费吗？', '课程、题库、模拟考试、自适应练习和错题本均免费。录播视频课程为可选付费内容。'],
        ['题目来自哪里？', '部分来自历年考试和教材，并标注来源与日期；其余为平台编写的练习题，始终单独标注。'],
        ['预测分数如何计算？', '根据你近期的作答、题目难度和样本量粗略估算，并显示误差范围。不是官方分数，也不作保证。'],
        ['需要注册吗？', '不需要。可立即开始，进度保存在本设备；注册账户可在所有设备同步。'],
        ['在中国和离线时能用吗？', '不依赖 Google 字体或服务，支持邮箱登录，可下载任意科目离线学习。']
      ],
      foot: { links: '平台链接', home: '中东教育平台', opp: '奖学金', guide: 'CSCA 考试指南', tg: 'Telegram 频道', official: '考试官网', credits: '图片版权', rights: '版权所有', disc: '独立教育平台，与 CSCA 主办方无官方关联。', design: FD.say('founded', 'zh') }
    }
  };
  const ART = {
    math: '<svg viewBox="0 0 120 80" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M10 70h100M20 76V6" opacity=".55"/><path d="M22 66C40 66 48 14 64 14s24 52 44 52" /><path d="M64 14v52" stroke-dasharray="3 4" opacity=".5"/><circle cx="64" cy="14" r="3" fill="currentColor"/></g></svg>',
    physics: '<svg viewBox="0 0 120 80" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M30 8h60" opacity=".55"/><path d="M60 8 82 58"/><circle cx="84" cy="62" r="7" fill="currentColor" fill-opacity=".2"/><path d="M60 8v54" stroke-dasharray="3 4" opacity=".5"/><path d="M60 40a32 32 0 0 0 12-3" opacity=".7"/><path d="m90 66 16-4M100 58l6 4-5 5" opacity=".7"/></g></svg>',
    chemistry: '<svg viewBox="0 0 120 80" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="m60 12 22 12.7v25.4L60 62.8 38 50.1V24.7z"/><path d="m60 20 15 8.7v17.3L60 54.7 45 46V28.7z" stroke-dasharray="3 4" opacity=".6"/><path d="M82 24.7 100 14M38 24.7 20 14M60 62.8V76" opacity=".7"/><circle cx="100" cy="14" r="3.5" fill="currentColor"/><circle cx="20" cy="14" r="3.5" fill="currentColor"/></g></svg>',
    chinese: '<svg viewBox="0 0 120 80" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><rect x="14" y="10" width="40" height="40" opacity=".5"/><path d="M14 30h40M34 10v40" stroke-dasharray="2 4" opacity=".45"/><rect x="66" y="10" width="40" height="40" opacity=".5"/><path d="M66 30h40M86 10v40" stroke-dasharray="2 4" opacity=".45"/><path d="M24 22h20v14H24zM34 16v28" stroke-width="2.2"/><path d="M76 18h20M86 18v6M74 28l24 0M80 28c0 8-4 12-8 14M92 28c0 8 4 12 8 14" stroke-width="2.2"/><path d="M20 66h80" opacity=".5"/></g></svg>'
  };
  const LAB_ART = {
    projectile: '<svg viewBox="0 0 120 70" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 62h104" opacity=".5"/><path d="M14 60C34 10 74 6 104 60" stroke-dasharray="4 4"/><circle cx="60" cy="22" r="4" fill="currentColor"/><path d="M14 60 30 40" /><path d="m26 40 4 0 0 4"/></g></svg>',
    circuit: '<svg viewBox="0 0 120 70" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M20 14h80v44H20z"/><path d="M44 14v-6M52 14v-6" stroke-width="2.4"/><path d="M70 58l4-6 4 12 4-12 4 12 4-6"/><circle cx="20" cy="36" r="8" fill="var(--card,#fff)"/><path d="M16 36h8M20 32v8"/></g></svg>',
    grapher: '<svg viewBox="0 0 120 70" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 38h104M60 4v62" opacity=".5"/><path d="M10 60c20-52 30-52 50-22s30 30 50-30"/><path d="M10 20c30 30 70 30 100 0" opacity=".55" stroke-dasharray="3 4"/></g></svg>',
    molecule: '<svg viewBox="0 0 120 70" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="60" cy="36" r="10" fill="currentColor" fill-opacity=".2"/><circle cx="26" cy="54" r="7"/><circle cx="94" cy="54" r="7"/><circle cx="60" cy="8" r="6"/><path d="M52 42 32 51M68 42l20 9M60 26V14"/></g></svg>'
  };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmtN = (n, lg) => { const s = Number(n || 0).toLocaleString('en-US'); return lg === 'ar' ? s.replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/,/g, '٬') : s; };
  const ic = name => '<svg class="i" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>';

  function html(lg, n, opt) {
    const x = X[lg] || X.ar; n = n || {}; opt = opt || {};
    const subj = n.subj || {}, lessonsBy = opt.lessonsBy || {};
    const official = opt.official || 'https://www.csca.cn/';
    return '<div id="landing" class="ld-page" data-lang="' + lg + '" dir="' + x.dir + '" lang="' + (lg === 'zh' ? 'zh' : lg) + '">' +
      '<header class="lp-top"><a class="lp-brand" href="./"><img src="../assets/brand/meep-mark-180.webp" alt="" width="40" height="40"><span><b>' + esc(x.brand) + '</b><small>' + esc(x.brandSub) + '</small></span></a>' +
      '<nav class="lp-nav" aria-label="' + esc(x.brand) + '">' + x.nav.map(a => '<a href="' + a[0] + '">' + esc(a[1]) + '</a>').join('') + '</nav>' +
      '<div class="lp-tools"><div class="lang-pills" role="group" aria-label="Language">' + [['ar', 'ع'], ['en', 'EN'], ['zh', '中']].map(([k, l]) => '<button type="button" data-lang="' + k + '" class="' + (lg === k ? 'on' : '') + '" aria-pressed="' + (lg === k) + '">' + l + '</button>').join('') + '</div>' +
      '<button type="button" class="btn ghost sm" data-act="signin" aria-label="' + esc(x.signin) + '">' + ic('user') + '<span>' + esc(x.signin) + '</span></button></div></header>' +
      '<section class="lp-hero"><div class="lp-hero-in"><div class="lp-hero-tx"><span class="lp-eyebrow">' + esc(x.eyebrow) + '</span><h1>' + esc(x.h1) + '</h1><p class="lp-h2">' + esc(x.h2) + '</p><p class="lp-fd">' + FD.svg(30) + '<span>' + esc(FD.say('founded', lg)) + '</span></p><p>' + esc(x.lead) + '</p>' +
      '<div class="lp-cta"><button type="button" class="btn gold lg" data-act="start">' + ic('play') + '<span>' + esc(x.start) + '</span></button>' +
      '<button type="button" class="btn line lg" data-act="place">' + ic('target') + '<span>' + esc(x.place) + '</span></button>' +
      '<button type="button" class="btn line lg" data-act="explore">' + ic('grid') + '<span>' + esc(x.explore) + '</span></button>' +
      '<button type="button" class="btn line lg" data-act="upload">' + ic('upload') + '<span>' + esc(x.upload) + '</span></button>' +
      '<button type="button" class="btn line lg" data-act="mock">' + ic('timer') + '<span>' + esc(x.mock) + '</span></button>' +
      '<button type="button" class="btn line lg lp-cont" data-act="cont" hidden>' + ic('book') + '<span>' + esc(x.cont) + '</span></button></div></div>' +
      '<aside class="lp-cd" aria-live="polite"><span class="lp-cd-h">' + ic('calendar') + ' ' + esc(x.cd) + '</span><div class="lp-cd-n"><b class="num" data-cd-n>—</b><span data-cd-l>' + esc(x.cdSet) + '</span></div>' +
      '<label class="lp-cd-in"><span class="sr">' + esc(x.cd) + '</span><input type="date" data-cd-in></label>' +
      '<div class="lp-cd-mini"><span>' + esc(x.fmt.math) + '</span><span>' + esc(x.fmt.chinese) + '</span></div></aside></div></section>' +
      '<section class="lp-stats" aria-label="' + esc(x.statsNote) + '">' + x.stats.map(([k, l]) => '<div><b class="num">' + fmtN(n[k], lg) + '</b><span>' + esc(l) + '</span></div>').join('') + '<p class="lp-note">' + esc(x.statsNote) + '</p></section>' +
      '<section class="lp-sec" id="subjects"><div class="lp-h"><h2>' + esc(x.subjH) + '</h2><p>' + esc(x.subjP) + '</p></div><div class="lp-subj">' +
      ['math', 'physics', 'chemistry', 'chinese'].map(s => '<a class="lp-sc lp-' + s + '" href="#/subject/' + s + '" data-act="subject" data-s="' + s + '"><span class="lp-art">' + ART[s] + '</span><h3>' + esc(x.subj[s][0]) + '</h3><p>' + esc(x.subj[s][1]) + '</p>' +
        '<div class="lp-meta"><span>' + ic('timer') + ' ' + esc(x.fmt[s]) + '</span><span>' + ic('book') + ' ' + fmtN(lessonsBy[s], lg) + ' ' + esc(x.lessons) + '</span><span>' + ic('layers') + ' ' + fmtN((subj[s] || {}).u, lg) + ' ' + esc(x.questions) + '</span></div><span class="lp-go">' + esc(x.go) + ' ' + ic('chevron') + '</span></a>').join('') + '</div></section>' +
      '<section class="lp-sec lp-lab" id="lab"><div class="lp-h"><h2>' + esc(x.labH) + '</h2><p>' + esc(x.labP) + '</p></div><div class="lp-labs">' +
      x.labs.map(([k, l]) => '<a class="lp-lt" href="#/lab?sim=' + k + '" data-act="lab" data-sim="' + k + '"><span class="lp-art">' + LAB_ART[k] + '</span><b>' + esc(l) + '</b></a>').join('') +
      '</div><div class="lp-c"><button type="button" class="btn ghost" data-act="labs">' + ic('lab') + '<span>' + esc(x.labGo) + ' (' + fmtN(n.sims, lg) + ')</span></button></div></section>' +
      '<section class="lp-sec" id="features"><div class="lp-h"><h2>' + esc(x.featH) + '</h2></div><div class="lp-feats">' + x.feats.map(f => '<div class="lp-f"><span class="lp-fi">' + ic(f[0]) + '</span><h3>' + esc(f[1]) + '</h3><p>' + esc(f[2]) + '</p></div>').join('') + '</div></section>' +
      '<section class="lp-sec lp-how"><div class="lp-h"><h2>' + esc(x.howH) + '</h2></div><ol>' + x.how.map((h, i) => '<li><span class="num">' + fmtN(i + 1, lg) + '</span><b>' + esc(h[0]) + '</b><p>' + esc(h[1]) + '</p></li>').join('') + '</ol></section>' +
      '<section class="lp-sec" id="faq"><div class="lp-h"><h2>' + esc(x.faqH) + '</h2></div><div class="lp-faq">' + x.faq.map(f => '<details><summary>' + esc(f[0]) + ic('chevdown') + '</summary><p>' + esc(f[1]) + '</p></details>').join('') + '</div></section>' +
      '<section class="lp-sec"><a class="lp-founder" href="..' + FD.page[lg] + '">' + FD.svg(72) + '<span><small>' + esc(x.fdH) + '</small><b' + (lg === 'ar' ? '' : ' lang="en"') + '>' + esc(FD.name(lg)) + '</b><i>' + esc(x.fdP) + '</i></span><em>' + esc(x.fdGo) + ' ' + ic('chevron') + '</em></a></section>' +
      '<footer class="lp-foot"><div class="lp-foot-in"><div><a class="lp-brand" href="../"><img src="../assets/brand/meep-mark-180.webp" alt="" width="36" height="36" loading="lazy"><span><b>' + esc(x.brand) + '</b><small>' + esc(x.brandSub) + '</small></span></a><p>' + esc(x.foot.disc) + '</p></div>' +
      '<nav aria-label="' + esc(x.foot.links) + '"><b>' + esc(x.foot.links) + '</b><a href="../">' + esc(x.foot.home) + '</a><a href="../opportunities/">' + esc(x.foot.opp) + '</a><a href="guide/' + (lg === 'ar' ? '' : lg + '/') + '">' + esc(x.foot.guide) + '</a><a href="https://t.me/mideast99" rel="noopener" target="_blank">' + esc(x.foot.tg) + '</a><a href="' + esc(official) + '" rel="noopener" target="_blank">' + esc(x.foot.official) + '</a><a href="../credits/">' + esc(x.foot.credits) + '</a></nav></div>' +
      '<div class="lp-copy"><span>© <span data-year>2026</span> ' + esc(x.brand) + ' — ' + esc(x.foot.rights) + '</span><span>' + esc(x.foot.design) + '</span></div></footer>' + FD.bar(lg, ic) + '</div>';
  }
  function cdText(lg, date) {
    const x = X[lg] || X.ar;
    if (!date) return { n: '—', l: x.cdSet };
    const d = Math.round((new Date(date + 'T00:00:00') - new Date(new Date().toDateString())) / 86400000);
    if (d === 0) return { n: '0', l: x.cdToday };
    if (d < 0) return { n: '—', l: x.cdPast };
    return { n: fmtN(d, lg), l: x.cdLeft };
  }
  window.MEEP_LANDING = { html, cdText, X };
})();
