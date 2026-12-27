/* "My university and major": which CSCA subjects each major asks for.
   Every row was copied from the university's own published list (link and date beside each university).
   Nothing here is inferred: a university that is not listed gets the general official rule and a link to csca.cn.
   Subject codes: M maths, P physics, C chemistry, H humanities Chinese, S STEM Chinese; "P/C" means either one. */
(function () {
  'use strict';
  const M = () => window.MEEP, U = () => window.MEEP_UI, E = () => window.MEEP_ENGINE, lg = () => M().prefs().lang;
  const T = (ar, en, zh) => lg() === 'ar' ? ar : lg() === 'zh' ? zh : en, N = x => M().N(x), esc = s => M().esc(s), ic = n => window.ICO(n), L = o => o[lg()] || o.en;
  const FD = window.MEEP_FOUNDER, CHECKED = '2026-12-27';
  /* id | field | Arabic | English | Chinese */
  const MJ = {}; `aero|eng|هندسة الطيران والفضاء|Aerospace Engineering|航空航天工程
mat|eng|علم وهندسة المواد|Materials Science and Engineering|材料科学与工程
mech|eng|التصميم والتصنيع الميكانيكي والأتمتة|Mechanical Design, Manufacturing and Automation|机械设计制造及其自动化
mecheng|eng|الهندسة الميكانيكية|Mechanical Engineering|机械工程
mechatr|eng|الهندسة الميكاترونية|Mechatronic Engineering|机械电子工程
emech|eng|الميكانيكا الهندسية|Engineering Mechanics|工程力学
elinfo|it|هندسة الإلكترونيات والمعلومات|Electronic Information Engineering|电子信息工程
elec|eng|الهندسة الكهربائية والأتمتة|Electrical Engineering and Automation|电气工程及其自动化
auto|eng|الأتمتة|Automation|自动化
comm|it|هندسة الاتصالات|Communication Engineering|通信工程
cs|it|علوم وتقنية الحاسوب|Computer Science and Technology|计算机科学与技术
se|it|هندسة البرمجيات|Software Engineering|软件工程
ai|it|الذكاء الاصطناعي|Artificial Intelligence|人工智能
intel|it|علوم وتقنية الذكاء|Intelligent Science and Technology|智能科学与技术
biot|sci|التقنية الحيوية|Biotechnology|生物技术
biopharm|med|المستحضرات الصيدلانية الحيوية|Biopharmaceuticals|生物制药
mbbs|med|الطب السريري (MBBS)|Clinical Medicine (MBBS)|临床医学
bme|med|الهندسة الطبية الحيوية|Biomedical Engineering|生物医学工程
ibms|med|العلوم الطبية الحيوية التكاملية (درجة مزدوجة)|Integrative Biomedical Sciences (Dual Degree)|整合生物医学科学（双学位）
binf|med|المعلوماتية الطبية الحيوية (درجة مزدوجة)|Biomedical Informatics (Dual Degree)|生物医学信息学（双学位）
civil|arch|الهندسة المدنية|Civil Engineering|土木工程
civils|arch|الهندسة المدنية (مدن مستدامة وذكية)|Civil Engineering (Sustainable and Smart Cities)|土木工程（可持续与智慧城市）
arch|arch|الهندسة المعمارية|Architecture|建筑学
archs|arch|العمارة (مدن مستدامة وذكية)|Architecture (Sustainable and Smart Cities)|建筑学（可持续与智慧城市）
plan|arch|التخطيط الحضري والريفي|Urban and Rural Planning|城乡规划
bldenv|arch|هندسة بيئة المباني والطاقة|Building Environment and Energy Engineering|建筑环境与能源应用工程
cpm|arch|إدارة المشاريع الهندسية|Construction and Project Management|工程管理
petro|earth|هندسة البترول|Petroleum Engineering|石油工程
resexp|earth|هندسة استكشاف الموارد|Resource Exploration Engineering|资源勘查工程
oilst|earth|هندسة تخزين ونقل النفط والغاز|Oil and Gas Storage and Transportation Engineering|油气储运工程
ocean|earth|هندسة النفط والغاز البحرية|Offshore Oil and Gas Engineering|海洋油气工程
mining|earth|هندسة التعدين|Mining Engineering|采矿工程
safety|earth|هندسة السلامة|Safety Engineering|安全工程
geol|earth|الهندسة الجيولوجية|Geological Engineering|地质工程
hydro|earth|الهيدرولوجيا وهندسة الموارد المائية|Hydrology and Water Resources Engineering|水文与水资源工程
geop|earth|الجيوفيزياء|Geophysics|地球物理学
geoinf|earth|علوم وتقنية معلومات الأرض|Geoinformation Science and Technology|地球信息科学与技术
minproc|earth|هندسة معالجة المعادن|Mineral Processing Engineering|矿物加工工程
survey|earth|هندسة المساحة ورسم الخرائط|Surveying and Mapping Engineering|测绘工程
gis|earth|علوم المعلومات الجغرافية|Geographic Information Science|地理信息科学
remote|earth|علوم وتقنية الاستشعار عن بعد|Remote Sensing Science and Technology|遥感科学与技术
envi|eng|الهندسة البيئية|Environmental Engineering|环境工程
energy|eng|هندسة الطاقة والقوى المحركة|Energy and Power Engineering|能源与动力工程
newen|eng|مواد وأجهزة الطاقة الجديدة|New Energy Materials and Devices|新能源材料与器件
chemeng|eng|الهندسة الكيميائية وتقنيتها|Chemical Engineering and Technology|化学工程与工艺
appchem|sci|الكيمياء التطبيقية|Applied Chemistry|应用化学
appmath|sci|الرياضيات والرياضيات التطبيقية|Mathematics and Applied Mathematics|数学与应用数学
appphys|sci|الفيزياء التطبيقية|Applied Physics|应用物理学
apppsy|sci|علم النفس التطبيقي|Applied Psychology|应用心理学
ba|biz|إدارة الأعمال|Business Administration|工商管理
trade|biz|الاقتصاد والتجارة الدولية|International Economics and Trade|国际经济与贸易
econ|biz|الاقتصاد|Economics|经济学
enecon|biz|اقتصاد الطاقة|Energy Economics|能源经济
fin|biz|التمويل|Finance|金融学
finm|biz|الإدارة المالية|Financial Management|财务管理
acc|biz|المحاسبة|Accounting|会计学
mkt|biz|التسويق|Marketing|市场营销
hr|biz|إدارة الموارد البشرية|Human Resource Management|人力资源管理
ecom|biz|التجارة الإلكترونية|E-commerce|电子商务
mis|biz|إدارة المعلومات ونظم المعلومات|Information Management and Information Systems|信息管理与信息系统
bigd|biz|إدارة البيانات الضخمة وتطبيقاتها|Big Data Management and Application|大数据管理与应用
pubad|biz|الإدارة العامة|Public Administration|行政管理
emerg|biz|إدارة الطوارئ|Emergency Management|应急管理
land|biz|إدارة موارد الأراضي|Land Resource Management|土地资源管理
gcm|hum|الاتصال (الاتصال والإدارة العالمية)|Communication (Global Communication and Management)|传播学（全球传播与管理）
media|hum|الاتصال والإعلام|Communication|传播学
eng|hum|اللغة الإنجليزية|English|英语
ger|hum|اللغة الألمانية|German|德语
clit|hum|اللغة الصينية وآدابها|Chinese Language and Literature|汉语言文学
sport|hum|التدريب الرياضي|Sports Training|运动训练
socsp|hum|الإرشاد والإدارة الرياضية المجتمعية|Social Sports Guidance and Management|社会体育指导与管理
fde|art|تصميم وهندسة الأزياء|Fashion Design and Engineering|服装设计与工程
fd|art|تصميم الأزياء والإكسسوارات|Fashion and Accessory Design|服装与服饰设计
fdeus|art|تصميم وهندسة الأزياء (برنامج صيني أمريكي)|Fashion Design and Engineering (Sino-American Program)|服装设计与工程（中美合作）
fdus|art|تصميم الأزياء والإكسسوارات (برنامج صيني أمريكي)|Fashion and Accessory Design (Sino-American Program)|服装与服饰设计（中美合作）
artt|art|الفن والتقنية|Art and Technology|艺术与科技
vcd|art|تصميم الاتصال البصري|Visual Communication Design|视觉传达设计
vcdus|art|تصميم الاتصال البصري (برنامج صيني أمريكي)|Visual Communication Design (Sino-American Program)|视觉传达设计（中美合作）
env|art|التصميم البيئي|Environmental Design|环境设计
prod|art|تصميم المنتجات|Product Design|产品设计
ind|art|التصميم الصناعي|Industrial Design|工业设计
dma|art|فنون الوسائط الرقمية|Digital Media Art|数字媒体艺术`.split('\n').forEach(r => { const p = r.split('|'); MJ[p[0]] = { id: p[0], f: p[1], ar: p[2], en: p[3], zh: p[4] }; });
  const FIELDS = [['eng', 'الهندسة', 'Engineering', '工程'], ['it', 'الحاسوب والاتصالات', 'Computing', '计算机与通信'], ['med', 'الطب والعلوم الحيوية', 'Medicine', '医学'], ['sci', 'العلوم', 'Sciences', '理学'], ['arch', 'العمارة والبناء', 'Architecture and construction', '建筑'], ['earth', 'النفط والتعدين والأرض', 'Petroleum, mining and earth', '石油矿业与地学'], ['biz', 'الاقتصاد والإدارة', 'Business', '经济管理'], ['hum', 'اللغات والعلوم الإنسانية', 'Languages and humanities', '人文语言'], ['art', 'الفنون والتصميم', 'Art and design', '艺术设计']];
  const R = (lang, sub, ids) => ids.split(' ').map(m => ({ m, lang, sub: sub.split(' ') }));
  const UNI = [
    { id: 'zju', ar: 'جامعة تشجيانغ', en: 'Zhejiang University', zh: '浙江大学', year: '2027', only: 'en', src: 'https://iczu.zju.edu.cn/_upload/article/files/c9/7e/7814085c40f2a430addf18fd4553/291c6d13-dfab-41be-9d98-116e62a17387.pdf',
      note: { ar: 'هذه القائمة للبرامج التي تُدرَّس بالإنجليزية فقط، ولغة الاختبار الإنجليزية. الموعد النهائي ٣١ مايو ٢٠٢٧، ولبرنامجي المدن الذكية جولة أولى تنتهي ٢٨ فبراير ٢٠٢٧. يطلب الطب والهندسة الطبية الحيوية ٧٠٪ أو أكثر في الرياضيات والفيزياء والكيمياء والأحياء في الثانوية.', en: 'This list covers English-taught programmes only, and the CSCA language must be English. Deadline 31 May 2027; the two Smart Cities programmes also have a first round ending 28 February 2027. Medicine and Biomedical Engineering ask for 70% or more in high-school maths, physics, chemistry and biology.', zh: '仅含英文授课项目，CSCA 须选英文试卷。截止 2027-05-31；智慧城市两个项目首轮截止 2027-02-28。临床医学与生物医学工程要求高中数理化生成绩 70% 以上。' },
      rows: [].concat(R('en', 'M C', 'mbbs bme ibms binf'), R('en', 'M P', 'civils archs'), R('en', 'M', 'gcm')) },
    { id: 'nwpu', ar: 'جامعة نورثويسترن للفنون التطبيقية', en: 'Northwestern Polytechnical University', zh: '西北工业大学', year: '2027', src: 'https://studyat.nwpu.edu.cn/info/1089/10371.htm',
      note: { ar: 'لا مقابلة بدون نتيجة CSCA. دفعات التقديم: حتى ٣١ ديسمبر ٢٠٢٦، ثم ٢٨ فبراير، ثم ١٥ أبريل، ثم ٢٠ مايو ٢٠٢٧. يُغلق التقديم على البرنامج عند اكتمال العدد.', en: 'No interview without a CSCA score. Application batches end 31 December 2026, 28 February, 15 April and 20 May 2027; a programme closes when it is full.', zh: '须提交 CSCA 成绩方可面试。各批次截止：2026-12-31、2027-02-28、2027-04-15、2027-05-20；额满即止。' },
      rows: [].concat(R('en', 'M P', 'aero mech emech elinfo elec cs'), R('en', 'M P/C', 'mat'), R('en', 'M', 'ba eng'), R('en', 'M C', 'biot'), R('zh', 'H M', 'trade ger'), R('zh', 'S M P', 'se')) },
    { id: 'zstu', ar: 'جامعة تشجيانغ للعلوم والتقنية', en: 'Zhejiang Sci-Tech University', zh: '浙江理工大学', year: '2027', src: 'https://admission.zstu.edu.cn/En/Csca',
      note: { ar: 'لا تُطلب الكيمياء لأي تخصص في هذه القائمة، والفيزياء مطلوبة لثلاثة تخصصات فقط.', en: 'No major on this list asks for chemistry, and only three ask for physics.', zh: '该校名单中没有专业要求化学，仅三个专业要求物理。' },
      rows: [].concat(R('zh', 'M S P', 'appphys'), R('zh', 'M S', 'apppsy fde cs se intel auto comm mech mechatr arch civil bldenv cpm biot biopharm'), R('zh', 'M H', 'fd artt vcd env prod dma econ trade acc hr eng fdus vcdus clit media'), R('en', 'M', 'cs mech arch biot trade fdeus'), R('zh', 'M H P', 'mis bigd')) },
    { id: 'cumt', ar: 'جامعة الصين للتعدين والتكنولوجيا', en: 'China University of Mining and Technology', zh: '中国矿业大学', year: '2027–2028', src: 'https://sac.cumt.edu.cn/info/1231/6147.htm',
      note: { ar: 'البرامج الإنجليزية يُختبر لها بالإنجليزية، والباقي بالصينية.', en: 'English-taught programmes take the English papers; the rest take the Chinese ones.', zh: '英文授课专业用英文试卷，其余用中文试卷。' },
      rows: [].concat(R('en', 'M P', 'mining safety mecheng arch'), R('zh', 'S M P', 'mining emech civil bldenv cpm mecheng elinfo auto geol hydro resexp geop geoinf envi survey gis remote elec energy mat newen appphys ai arch ind plan'), R('zh', 'S M C', 'chemeng minproc'), R('zh', 'H/S M', 'fin mkt acc hr ecom bigd pubad emerg land eng env sport socsp')) },
    { id: 'cup', ar: 'جامعة الصين للبترول (بكين)', en: 'China University of Petroleum (Beijing)', zh: '中国石油大学（北京）', year: '2026', src: 'https://www.cup.edu.cn/overseas/cn/docs/2025-11/9e2fd27ecebf42dfa61932d8450c0acb.pdf',
      note: { ar: 'هذه قائمة قبول ٢٠٢٦، وهي آخر قائمة وجدناها. راجع الجامعة قبل التسجيل لقبول ٢٠٢٧.', en: 'This is the 2026 intake list, the latest we found. Check with the university before registering for 2027.', zh: '此为 2026 年名单（目前找到的最新版），申请 2027 年请先向学校确认。' }, old: 1,
      rows: [].concat(R('en', 'M P/C', 'petro cs trade'), R('en', 'M C', 'chemeng'), R('en', 'M', 'eng'), R('zh', 'S M P/C', 'resexp petro mech energy oilst ocean elinfo cs auto appmath mis'), R('zh', 'S M C', 'chemeng appchem'), R('zh', 'S M P', 'finm acc fin enecon')) }
  ];
  const RULES = [
    { ar: 'جامعة العلوم والتكنولوجيا ببكين', en: 'University of Science and Technology Beijing', zh: '北京科技大学', year: '2027', src: 'https://iscen.ustb.edu.cn/Notices/e9ee1b43be2e4a0eb0085f9e520eb76a.htm', t: { ar: 'الرياضيات للجميع، ومادة من الفيزياء والكيمياء على الأقل للعلوم والهندسة، والصينية المهنية بحسب التخصص. البرنامجان الإنجليزيان (الهندسة البيئية، وعلم وهندسة المواد): رياضيات وكيمياء بالإنجليزية.', en: 'Maths for everyone; at least one of physics and chemistry for science and engineering; Professional Chinese by category. The two English-taught programmes (Environmental Engineering; Materials Science and Engineering): maths and chemistry in English.', zh: '数学必考；理工类物理、化学至少选一；专业中文按专业类别。两个英文授课专业（环境工程、材料科学与工程）考英文数学和英文化学。' } },
    { ar: 'جامعة هاينان', en: 'Hainan University', zh: '海南大学', year: '2026–2027', src: 'https://sie.hainanu.edu.cn/info/1549/9164.htm', t: { ar: 'الرياضيات للجميع، وفيزياء أو كيمياء على الأقل لتخصصات العلوم والهندسة والزراعة والطب. متقدمو تخصص اللغة الصينية يُعفون من الصينية المهنية بشهادة HSK 4 سارية.', en: 'Maths for everyone; at least one of physics and chemistry for science, engineering, agriculture and medicine. Applicants to the Chinese-language major with a valid HSK 4 are exempt from Professional Chinese.', zh: '数学必考；理工农医类物理、化学至少选一。汉语言专业申请人持有效 HSK 四级可免考专业中文。' } }
  ];
  /* sessions still ahead, with their registration windows (USTB notice of 28 October 2026, quoting csca.cn) */
  const SESS = [['2027-01-23', '2027-01-24', '2026-12-30', '2027-01-05'], ['2027-03-13', '2027-03-14', '2027-02-16', '2027-02-22'], ['2027-04-24', '2027-04-25', '2027-03-26', '2027-04-01'], ['2027-06-26', '2027-06-27', '2027-06-02', '2027-06-08']];
  const SESS_SRC = RULES[0].src;

  const SN = { M: ['math', 'الرياضيات', 'Maths', '数学'], P: ['physics', 'الفيزياء', 'Physics', '物理'], C: ['chemistry', 'الكيمياء', 'Chemistry', '化学'], H: ['chinese', 'صينية العلوم الإنسانية', 'Humanities Chinese', '文科中文'], S: ['chinese', 'صينية العلوم والهندسة', 'STEM Chinese', '理科中文'] };
  const nm = c => T(SN[c][1], SN[c][2], SN[c][3]), or = () => T(' أو ', ' or ', ' 或 ');
  const chips = sub => sub.map(x => '<span class="un-s">' + x.split('/').map(c => '<b style="--c:' + M().SUBJ[SN[c][0]].color + '">' + nm(c) + '</b>').join(or()) + '</span>').join('');
  const langN = l => l === 'en' ? T('بالإنجليزية', 'English-taught', '英文授课') : T('بالصينية', 'Chinese-taught', '中文授课');
  const subsOf = sub => [...new Set(sub.map(x => SN[x.split('/')[0]][0]))];
  const uName = u => esc(L(u)), mName = m => esc(L(m));
  const day = s => new Date(s + 'T00:00:00').toLocaleDateString(lg() === 'zh' ? 'zh-CN' : lg() === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const iso = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const norm = s => s.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u0652]/g, '');
  const get = k => { const p = String(k || '').split('.'), u = UNI.find(x => x.id === p[0]), r = u && u.rows.find(x => x.m === p[1] && x.lang === p[2]); return r ? { u, r, m: MJ[r.m] } : null; };
  const key = (u, r) => u.id + '.' + r.m + '.' + r.lang;
  const ext = (href, t) => '<a class="un-src" href="' + href + '" target="_blank" rel="noopener">' + ic('link') + ' ' + t + '</a>';

  function detail(x) {
    const p = U().prof() || {}, on = p.uni === key(x.u, x.r), subs = [].concat(...x.r.sub.map(s => s.split('/').map(c => [c, s.includes('/')])));
    return '<div class="card un-d" id="unD"><div class="un-h"><div><small class="muted">' + uName(x.u) + ' · ' + x.u.year + '</small><h2>' + mName(x.m) + '</h2><p class="muted">' + (lg() === 'zh' ? esc(x.m.en) : '<span lang="zh" class="zh">' + esc(x.m.zh) + '</span>') + ' · ' + langN(x.r.lang) + '</p></div>' +
      '<button type="button" class="btn ' + (on ? 'ghost' : 'gold') + '" id="unSet">' + ic(on ? 'check' : 'target') + ' ' + (on ? T('هذا هدفي', 'This is my goal', '已设为目标') : T('اجعله هدفي', 'Set as my goal', '设为目标')) + '</button></div>' +
      '<div class="un-sub">' + subs.map(([c, alt]) => { const s = SN[c][0], r = E().readiness(s); return '<a class="un-c" href="#/subject/' + s + '" style="--c:' + M().SUBJ[s].color + '"><span class="dsj-ic" style="background:' + M().SUBJ[s].color + '">' + ic(M().SUBJ[s].ico) + '</span><span><b>' + nm(c) + '</b><small>' + (alt ? T('اختر واحدة من الاثنتين', 'Choose one of the two', '二选一') : T('مطلوبة', 'Required', '必考')) + ' · ' + (x.r.lang === 'en' ? T('بالإنجليزية', 'in English', '英文卷') : T('بالصينية', 'in Chinese', '中文卷')) + '</small></span><span class="num">' + (r.n < 8 ? '—' : N(r.score) + ' ± ' + N(r.margin)) + '<small>' + T('جاهزيتك التقديرية', 'Your estimated readiness', '预估准备度') + '</small></span></a>'; }).join('') + '</div>' +
      '<p>' + esc(L(x.u.note)) + '</p><div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn ghost sm" href="#/plan">' + ic('calendar') + ' ' + T('خطة الدراسة', 'Study plan', '学习计划') + '</a><a class="btn ghost sm" href="#/adaptive">' + ic('bolt') + ' ' + T('تدريب ذكي', 'Smart practice', '智能练习') + '</a>' + ext(x.u.src, T('القائمة الرسمية للجامعة', 'The university’s official list', '学校官方名单')) + '</div></div>';
  }

  let st = { q: '', f: '', l: '', u: '', x: '' };
  function vUni(v, params) {
    if (params.get('x')) st.x = params.get('x');
    const p = U().prof() || {}; if (!st.x && p.uni) st.x = p.uni;
    const total = UNI.reduce((a, u) => a + u.rows.length, 0), today = iso(), next = SESS.filter(s => s[0] >= today);
    v.innerHTML = '<div class="crumbs"><a href="#/home">' + T('لوحتي', 'Dashboard', '我的主页') + '</a> / ' + T('جامعتي وتخصصي', 'My university and major', '我的院校与专业') + '</div><h1>' + ic('landmark') + ' ' + T('جامعتي وتخصصي', 'My university and major', '我的院校与专业') + '</h1>' +
      '<p class="muted">' + T('اختر الجامعة والتخصص لترى مواد CSCA المطلوبة كما نشرتها الجامعة. لدينا ' + N(total) + ' برنامجًا موثقًا من ' + N(UNI.length) + ' جامعات، مع رابط المصدر لكل جامعة.', 'Choose a university and major to see the CSCA subjects the university itself published: ' + total + ' documented programmes at ' + UNI.length + ' universities, each with its source.', '选择院校与专业，查看学校官方公布的 CSCA 科目：' + UNI.length + ' 所大学 ' + total + ' 个项目，均附来源。') + '</p>' +
      '<div id="unX"></div><div class="card un-f"><label class="un-q">' + ic('search') + '<input type="search" id="unQ" value="' + esc(st.q) + '" placeholder="' + T('ابحث عن تخصص، مثل: هندسة البترول', 'Search a major, e.g. petroleum', '搜索专业，如：石油') + '" aria-label="' + T('ابحث عن تخصص', 'Search majors', '搜索专业') + '"></label>' +
      '<div class="un-sel"><label>' + T('الجامعة', 'University', '院校') + '<select id="unU"><option value="">' + T('كل الجامعات', 'All universities', '全部院校') + '</option>' + UNI.map(u => '<option value="' + u.id + '"' + (st.u === u.id ? ' selected' : '') + '>' + uName(u) + '</option>').join('') + '</select></label>' +
      '<label>' + T('المجال', 'Field', '领域') + '<select id="unF"><option value="">' + T('كل المجالات', 'All fields', '全部领域') + '</option>' + FIELDS.map(f => '<option value="' + f[0] + '"' + (st.f === f[0] ? ' selected' : '') + '>' + T(f[1], f[2], f[3]) + '</option>').join('') + '</select></label>' +
      '<label>' + T('لغة الدراسة', 'Teaching language', '授课语言') + '<select id="unL"><option value="">' + T('الكل', 'Any', '不限') + '</option>' + ['en', 'zh'].map(l => '<option value="' + l + '"' + (st.l === l ? ' selected' : '') + '>' + langN(l) + '</option>').join('') + '</select></label></div></div>' +
      '<p class="muted" id="unN" role="status"></p><div id="unR"></div>' +
      '<section class="card"><h2 class="h3">' + ic('info') + ' ' + T('جامعتك ليست في القائمة؟', 'Is your university not listed?', '没有你的院校？') + '</h2><p>' + T('القاعدة العامة: الرياضيات مطلوبة من الجميع. الصينية المهنية مطلوبة للبرامج التي تُدرَّس بالصينية ولمتقدمي منحة الحكومة الصينية. وتخصصات العلوم والهندسة والزراعة والطب تطلب عادة الفيزياء أو الكيمياء. القرار النهائي للجامعة، فاسألها قبل أن تسجل.', 'The general rule: maths is required of everyone. Professional Chinese is required for Chinese-taught programmes and for Chinese Government Scholarship applicants. Science, engineering, agriculture and medicine usually ask for physics or chemistry. The university decides, so ask it before you register.', '一般规则：数学必考；中文授课项目及中国政府奖学金申请人须考专业中文；理工农医类通常需物理或化学。以学校要求为准，报名前请先确认。') + '</p>' +
      RULES.map(r => '<div class="un-r"><b>' + uName(r) + ' · ' + r.year + '</b><p>' + esc(L(r.t)) + '</p>' + ext(r.src, T('المصدر', 'Source', '来源')) + '</div>').join('') + ext('https://www.csca.cn', T('موقع CSCA الرسمي', 'Official CSCA website', 'CSCA 官网')) + '</section>' +
      (next.length ? '<section class="card"><h2 class="h3">' + ic('calendar') + ' ' + T('مواعيد الاختبار القادمة', 'Upcoming exam sessions', '近期考试') + '</h2><div class="un-t">' + next.map(s => '<div class="un-e' + (today >= s[2] && today <= s[3] ? ' open' : '') + '"><b>' + day(s[0]) + '</b><small>' + (today > s[3] ? T('انتهى التسجيل', 'Registration closed', '报名已截止') : T('التسجيل من ', 'Register ', '报名：') + day(s[2]) + T(' إلى ', ' to ', ' 至 ') + day(s[3])) + '</small><button type="button" class="btn ghost sm" data-d="' + s[0] + '">' + ((p.examDate || '') === s[0] ? ic('check') + ' ' + T('موعدي', 'My session', '我的场次') : T('هذا موعدي', 'This is my session', '选这一场')) + '</button></div>').join('') + '</div><p class="muted">' + T('تأكد من الموعد في الموقع الرسمي قبل الدفع. ', 'Confirm the date on the official site before paying. ', '付款前请在官网核实日期。') + ext(SESS_SRC, T('المصدر', 'Source', '来源')) + '</p></section>' : '') +
      '<section class="card"><h2 class="h3">' + ic('award') + ' ' + T('المنح الصينية', 'Chinese scholarships', '中国奖学金') + '</h2><p>' + T('متقدمو منحة الحكومة الصينية للبكالوريوس يحتاجون الرياضيات والصينية المهنية، ثم الفيزياء أو الكيمياء بحسب الجامعة والتخصص.', 'Undergraduate applicants for the Chinese Government Scholarship need maths and Professional Chinese, then physics or chemistry as the university and major require.', '中国政府奖学金本科申请人须考数学与专业中文，物理、化学按学校和专业要求。') + ' ' + ext('https://admission.zstu.edu.cn/En/Csca', T('المصدر', 'Source', '来源')) + '</p><div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn sm" href="../scholarships/china-comprehensive.html">' + T('دليل المنح الصينية', 'Chinese scholarships guide', '中国奖学金指南') + '</a><a class="btn ghost sm" href="../articles/chinese-government-scholarship-2027/">' + T('منحة الحكومة الصينية ٢٠٢٧', 'Government scholarship 2027', '2027 中国政府奖学金') + '</a><a class="btn ghost sm" href="../articles/chinese-scholarship-study-plan/">' + T('كتابة خطة الدراسة', 'Writing the study plan', '学习计划写法') + '</a></div></section>' +
      '<p class="muted">' + T('راجعنا هذه القوائم من صفحات الجامعات يوم ', 'These lists were checked on the universities’ own pages on ', '以上名单核对日期：') + day(CHECKED) + T('. قد تتغير، والمرجع هو الجامعة.', '. They can change; the university’s page is the reference.', '，如有变动以学校公布为准。') + '</p><p class="fd-cred">' + esc(FD.say('founder', lg())) + '</p>';
    const $ = s => v.querySelector(s);
    const setP = o => { const d = M().data(); d.prof = Object.assign({ subjects: ['math', 'chinese'], examLang: 'zh', examDate: '', target: 75, daily: 60, self: {} }, d.prof || {}, o, { t: Date.now() }); M().save(); };
    function drawX(scroll) {
      const x = get(st.x), box = $('#unX'); box.innerHTML = x ? detail(x) : ''; if (!x) return;
      $('#unSet').onclick = () => { const extra = x.r.sub.some(s => s.includes('/')) ? ((U().prof() || {}).subjects || []).filter(s => s === 'physics' || s === 'chemistry') : []; const subs = [...new Set(subsOf(x.r.sub.filter(s => !s.includes('/'))).concat(extra.length ? extra : x.r.sub.some(s => s.includes('/')) ? ['physics'] : []))]; setP({ uni: key(x.u, x.r), uniL: { ar: x.m.ar + '، ' + x.u.ar, en: x.m.en + ', ' + x.u.en, zh: x.u.zh + ' ' + x.m.zh }, subjects: subs, examLang: x.r.lang }); M().toast(T('ضُبطت موادك ولغة اختبارك على هذا الهدف', 'Your subjects and exam language now follow this goal', '已按目标设置科目与考试语言')); U().nav && U().nav(); drawX(); };
      if (scroll) box.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    function drawR() {
      const q = norm(st.q.trim()); let n = 0;
      $('#unR').innerHTML = UNI.filter(u => !st.u || u.id === st.u).map(u => { const rs = u.rows.filter(r => { const m = MJ[r.m]; return (!st.l || r.lang === st.l) && (!st.f || m.f === st.f) && (!q || norm(m.ar + ' ' + m.en + ' ' + m.zh + ' ' + u.ar + ' ' + u.en + ' ' + u.zh).includes(q)); }); n += rs.length; const open = q || st.f || st.u || st.l;
        return rs.length ? '<details class="card un-u"' + (open ? ' open' : '') + '><summary><b>' + uName(u) + '</b><small>' + (lg() === 'zh' ? '' : '<span lang="zh" class="zh">' + esc(u.zh) + '</span> · ') + T('قبول ', 'Intake ', '入学 ') + u.year + (u.old ? ' · ' + T('راجع الجامعة لسنة ٢٠٢٧', 'check for 2027', '2027年请确认') : '') + ' · ' + N(rs.length) + ' ' + T('برنامج', 'programmes', '个项目') + '</small></summary><p class="muted">' + esc(L(u.note)) + ' ' + ext(u.src, T('المصدر الرسمي', 'Official source', '官方来源')) + '</p><div class="un-l">' + rs.map(r => '<button type="button" class="un-m" data-x="' + key(u, r) + '"><span><b>' + mName(MJ[r.m]) + '</b><small>' + langN(r.lang) + '</small></span><span class="un-ss">' + chips(r.sub) + '</span></button>').join('') + '</div></details>' : ''; }).join('');
      $('#unN').textContent = n ? T('عدد البرامج: ', 'Programmes: ', '项目数：') + N(n) : T('لا نتيجة موثقة. جرّب كلمة أخرى أو اقرأ القاعدة العامة أسفل.', 'No documented match. Try another word or read the general rule below.', '没有匹配的官方记录，请换个关键词或查看下方一般规则。');
      v.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { st.x = b.dataset.x; drawX(true); });
    }
    $('#unQ').oninput = e => { st.q = e.target.value; drawR(); };
    [['#unU', 'u'], ['#unF', 'f'], ['#unL', 'l']].forEach(([s, k]) => { $(s).onchange = e => { st[k] = e.target.value; drawR(); }; });
    v.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { setP({ examDate: b.dataset.d }); M().toast(T('حُفظ موعدك، وسيحسب العدّ التنازلي منه', 'Session saved; the countdown now uses it', '已保存，倒计时将以此计算')); vUni(v, new URLSearchParams()); });
    drawX(); drawR();
  }
  window.MEEP_VIEWS = Object.assign(window.MEEP_VIEWS || {}, { 'my-uni': vUni });
  window.MEEP_UNIS = { UNI, MJ, RULES, get, FIELDS };
})();
