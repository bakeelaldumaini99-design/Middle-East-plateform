'use strict';
/* The CSCA examination syllabus (2025 edition, published on csca.cn by the China Scholarship Council) as a map of our own:
   subject → module → point → the concepts of the bank that cover it. Names and objectives are written by the academy;
   the official text is not reproduced, only the number of the module and the order of the point in it (ref).
   REVIEW lists concepts that the published syllabus does not name: their questions stay available as extra practice,
   but they are not counted as approved questions and never enter the mock exams. */
const P = (n, o, c) => { const T = a => { const [ar, en, zh] = a.split('|'); return { ar, en, zh }; }; return { n: T(n), o: T(o), c: c.split(' ') }; };
const M = (n, p) => { const [ar, en, zh] = n.split('|'); return { n: { ar, en, zh }, p }; };
const S = {
  math: { src: 'https://csca.cn', ed: '2025', time: 60, q: 48, m: [
    M('المجموعات والمتباينات|Sets and inequalities|集合与不等式', [
      P('المجموعات: تعريفها وتمثيلها والعمليات عليها|Sets: meaning, notation and operations|集合的含义、表示与运算', 'يمثل المجموعات بطرائق مختلفة ويحسب التقاطع والاتحاد والمتممة وعدد المجموعات الجزئية.|Write sets in different ways and work out intersections, unions, complements and the number of subsets.|会表示集合，会求交、并、补集及子集个数。', 'm-sets.numset m-sets.subset m-sets.finite m-sets.interval'),
      P('خواص المتباينات وطرائق حلها|Properties of inequalities and how to solve them|不等式的性质与解法', 'يحل المتباينات الخطية والتربيعية والكسرية والمطلقة ويطبق خواصها.|Solve linear, quadratic, rational and absolute-value inequalities and use their properties.|会解一次、二次、分式及绝对值不等式，并运用其性质。', 'm-ineq.linear m-ineq.quad m-ineq.rational m-ineq.abs m-ineq.property m-ineq.param m-ineq.amgm')]),
    M('الدوال|Functions|函数', [
      P('مفهوم الدالة وخواصها|The idea of a function and its properties|函数的概念与性质', 'يجد المجال والمدى ويحدد التزايد والتناقص والزوجية.|Find the domain and range and decide monotonicity and parity.|会求定义域与值域，会判断单调性与奇偶性。', 'm-func.domain m-func.eval m-func.same m-func.mono m-func.parity m-func.inverse m-func.quadf m-func.point'),
      P('دوال القوى والأسية واللوغاريتمية|Power, exponential and logarithmic functions|幂函数、指数函数与对数函数', 'يستخدم قوانين القوى واللوغاريتمات ويقرأ الرسوم ويقارن القيم.|Use the laws of powers and logarithms, read graphs and compare values.|会用幂与对数的运算法则，会读图与比较大小。', 'm-explog.rules m-explog.graph m-explog.compare m-explog.ineq'),
      P('الدوال المثلثية|Trigonometric functions|三角函数', 'يحسب النسب المثلثية ويستخدم المتطابقات ويقرأ الدورة والسعة ويحل المثلث.|Work out ratios, use identities, read period and amplitude, solve triangles.|会求三角函数值，会用恒等式，会读周期与振幅，会解三角形。', 'm-trig.radian m-trig.terminal m-trig.special m-trig.given m-trig.graph m-trigid.sum m-trigid.double m-trigid.aux m-trigid.triangle'),
      P('المتتابعات الحسابية والهندسية|Arithmetic and geometric sequences|等差数列与等比数列', 'يكتب الحد العام ويحسب المجموع لكل من النوعين.|Write the general term and work out the sum of both kinds.|会写通项公式并求和。', 'm-seq.arith m-seq.geo m-seq.mean m-seq.sn m-seq.rec m-seq.pattern'),
      P('المشتقة: تعريفها ومعناها الهندسي وتطبيقات بسيطة|Derivatives: meaning, tangent and simple uses|导数的定义、几何意义与简单应用', 'يشتق الدوال الأساسية ويكتب معادلة المماس ويجد القيم القصوى.|Differentiate basic functions, write a tangent line and find extreme values.|会求基本函数的导数、切线方程与极值最值。', 'm-deriv.def m-deriv.rules m-deriv.tangent m-deriv.mono m-deriv.opt')]),
    M('الهندسة والجبر|Geometry and algebra|几何与代数', [
      P('المستقيم والدائرة والقطوع|Lines, circles and conic sections|直线、圆与圆锥曲线', 'يكتب المعادلات ويستخرج منها الخواص ويحدد الأوضاع النسبية.|Write equations, read properties from them and find relative positions.|会求方程，会由方程读性质，会判断位置关系。', 'm-line.slope m-line.forms m-line.rel m-line.dist m-line.sym m-line.quadrant m-line.circle m-line.cline m-conic.ell m-conic.hyp m-conic.para'),
      P('المتجهات والأعداد المركبة|Vectors and complex numbers|向量与复数', 'يجمع المتجهات ويحسب الضرب القياسي ويجري العمليات الأربع على الأعداد المركبة.|Combine vectors, find dot products and do the four operations on complex numbers.|会进行向量运算与复数四则运算。', 'm-vec.coord m-vec.dot m-vec.par m-cplx.alg m-cplx.eq m-cplx.param'),
      P('هندسة الفراغ|Space geometry|空间几何', 'يستخدم الإحداثيات في الفراغ ويحسب حجوم المجسمات البسيطة ومساحاتها.|Use coordinates in space and find volumes and areas of simple solids.|会用空间直角坐标系，会求简单几何体的体积与表面积。', 'm-solid.space m-solid.prism m-solid.cone m-solid.sphere m-solid.spatial')]),
    M('الاحتمال والإحصاء|Probability and statistics|概率与统计', [
      P('الاحتمال الكلاسيكي وحسابه|Classical probability and its calculation|古典概型与概率计算', 'يعدّ الحالات ويحسب الاحتمال لأحداث بسيطة ومركبة.|Count cases and find the probability of simple and combined events.|会计数并计算概率。', 'm-prob.classic m-prob.count m-prob.cond'),
      P('المتوسط والتباين|Mean and variance|均值与方差', 'يحسب المقاييس الإحصائية ويفسرها.|Work out and interpret statistical measures.|会计算并解释数字特征。', 'm-prob.stat'),
      P('أساسيات التوزيع الطبيعي|Basics of the normal distribution|正态分布的基本概念', 'يستخدم تماثل منحنى التوزيع الطبيعي وقاعدة الانحراف المعياري.|Use the symmetry of the normal curve and the standard deviation rule.|会用正态曲线的对称性与标准差规则。', 'm-prob.normal')])] },
  physics: { src: 'https://csca.cn', ed: '2025', time: 60, q: 48, m: [
    M('الميكانيكا|Mechanics|力学', [
      P('علم الحركة والسقوط الحر|Kinematics and free fall|运动学与自由落体', 'يصف الحركة بالإزاحة والسرعة والتسارع ويحل مسائل التسارع المنتظم.|Describe motion with displacement, velocity and acceleration and solve uniform acceleration problems.|会用位移、速度、加速度描述运动，会解匀变速问题。', 'p-kin.scalar p-kin.displacement p-kin.uniform p-kin.uniacc p-kin.fall p-kin.projectile p-kin.graph'),
      P('قوانين نيوتن وتطبيقاتها|Newton’s laws and their use|牛顿运动定律及应用', 'يحلل القوى ويطبق قوانين نيوتن.|Analyse forces and apply Newton’s laws.|会受力分析并应用牛顿定律。', 'p-force.concept p-force.resultant p-force.balance p-force.friction p-force.spring p-newton.inertia p-newton.second p-newton.pairs p-newton.weight p-newton.lift p-newton.incline p-newton.units'),
      P('الزخم والدفع وحفظ الزخم|Momentum, impulse and conservation|动量、冲量与动量守恒', 'يربط الدفع بتغير الزخم ويطبق حفظ الزخم في التصادم.|Link impulse to change of momentum and use conservation in collisions.|会用动量定理与动量守恒定律。', 'p-mom.basic p-mom.impulse p-mom.conserve'),
      P('الشغل والطاقة وحفظ الطاقة الميكانيكية|Work, energy and conservation of mechanical energy|功和能、机械能守恒', 'يحسب الشغل والقدرة والطاقة ويطبق حفظها.|Work out work, power and energy and use conservation.|会求功、功率和能量，会用机械能守恒。', 'p-energy.work p-energy.power p-energy.potential p-energy.theorem p-energy.conserve p-energy.spring'),
      P('الحركة الدائرية والجاذبية|Circular motion and gravitation|圆周运动与万有引力', 'يحسب القوة المركزية ويطبق قانون الجذب العام.|Find the centripetal force and use the law of gravitation.|会求向心力，会用万有引力定律。', 'p-circ.basic p-circ.shared p-circ.centripetal p-circ.gravity'),
      P('الحركة التوافقية والموجات|Harmonic motion and mechanical waves|简谐振动与机械波', 'يحسب الدورة ويربط سرعة الموجة بالتردد وطول الموجة.|Find the period and link wave speed, frequency and wavelength.|会求周期，会用波速、频率、波长的关系。', 'p-wave.shm p-wave.speed p-wave.waveform')]),
    M('الكهرومغناطيسية|Electromagnetism|电磁学', [
      P('الكهرباء الساكنة|Electrostatics|静电场', 'يطبق قانون كولوم ويحسب شدة المجال والجهد.|Use Coulomb’s law and find field strength and potential.|会用库仑定律，会求场强与电势。', 'p-estat.coulomb p-estat.field p-estat.lines p-estat.work p-estat.touch p-estat.motion'),
      P('دوائر التيار المستمر|Direct-current circuits|直流电路', 'يطبق قانون أوم على التوالي والتوازي.|Use Ohm’s law with series and parallel resistors.|会用欧姆定律分析串并联电路。', 'p-circuit.combine p-circuit.power p-circuit.emf p-circuit.material p-circuit.motor'),
      P('المجال المغناطيسي وقواه|Magnetic field and its forces|磁场与磁场力', 'يحسب قوة أمبير وقوة لورنتز.|Find the Ampère force and the Lorentz force.|会求安培力与洛伦兹力。', 'p-mag.concept p-mag.ampere p-mag.lorentz p-mag.flux'),
      P('الحث الكهرومغناطيسي|Electromagnetic induction|电磁感应', 'يطبق قانون فاراداي ويحدد اتجاه التيار بقاعدة لنز.|Use Faraday’s law and find the direction with Lenz’s law.|会用法拉第定律与楞次定律。', 'p-induct.faraday p-induct.lenz p-induct.rod')]),
    M('الحرارة|Thermal physics|热学', [
      P('النظرية الحركية|Kinetic theory|分子动理论', 'يفسر الحرارة والضغط بحركة الجزيئات.|Explain temperature and pressure by the motion of molecules.|会用分子运动解释温度与压强。', 'p-kinetic.molecular'),
      P('معادلة الغاز المثالي|The ideal gas equation|理想气体状态方程', 'يحسب الضغط والحجم والحرارة في تحولات الغاز.|Find pressure, volume and temperature in gas processes.|会求气体状态变化中的压强、体积、温度。', 'p-gas.state p-gas.iso p-gas.graph'),
      P('القانون الأول للديناميكا الحرارية|The first law of thermodynamics|热力学第一定律', 'يربط الطاقة الداخلية بالحرارة والشغل.|Link internal energy with heat and work.|会用内能、热量与功的关系。', 'p-first.law')]),
    M('البصريات|Optics|光学', [
      P('الانعكاس والانكسار|Reflection and refraction|反射与折射', 'يطبق قانوني الانعكاس والانكسار والانعكاس الكلي.|Use the laws of reflection and refraction and total reflection.|会用反射、折射定律与全反射。', 'p-geo.reflect p-geo.refract p-geo.total'),
      P('التداخل والحيود|Interference and diffraction|干涉与衍射', 'يفسر أهداب التداخل والحيود.|Explain interference and diffraction patterns.|会解释干涉与衍射现象。', 'p-phys.wave-optics')]),
    M('الفيزياء الحديثة|Modern physics|近代物理', [
      P('الظاهرة الكهروضوئية|The photoelectric effect|光电效应', 'يطبق معادلة أينشتاين للظاهرة الكهروضوئية.|Use Einstein’s photoelectric equation.|会用爱因斯坦光电效应方程。', 'p-photo.photoelectric'),
      P('بنية الذرة والنواة|Atomic structure and nuclei|原子结构与核物理', 'يستخدم مستويات الطاقة وعمر النصف والتفاعلات النووية.|Use energy levels, half-life and nuclear reactions.|会用能级、半衰期与核反应。', 'p-atom.levels')])] },
  chemistry: { src: 'https://csca.cn', ed: '2025', time: 60, q: 48, m: [
    M('المفاهيم الأساسية والحسابات|Basic ideas and calculations|基本概念及计算', [
      P('تصنيف المادة وتغير حالاتها|Classes of matter and changes of state|物质分类与状态变化', 'يصنف المواد ويميز التغير الفيزيائي من الكيميائي.|Classify substances and tell physical from chemical change.|会给物质分类，会区分物理变化与化学变化。', 'c-matter.pure c-matter.change c-matter.oxide c-matter.allotrope'),
      P('الرموز وكتابة المعادلات|Notation and equations|化学用语与方程式', 'يكتب الصيغ والمعادلات ويحدد نوع التفاعل.|Write formulas and equations and name the reaction type.|会写化学式与方程式，会判断反应类型。', 'c-matter.name c-matter.reaction'),
      P('التركيز وحساب pH|Concentration and pH|溶液浓度与 pH', 'يحسب التركيز المولي والرقم الهيدروجيني.|Work out molar concentration and pH.|会求物质的量浓度与 pH。', 'c-sol.molar c-sol.solubility c-sol.kind c-sol.lab c-acid.ph'),
      P('كمية المادة|Amount of substance|物质的量', 'يحول بين الكتلة والمول وعدد الجسيمات ويحسب من المعادلة.|Convert mass, moles and particles and calculate from equations.|会在质量、物质的量与粒子数间换算并计算。', 'c-mole.avogadro c-mole.stoich c-mole.mixture'),
      P('تطبيق معادلة الغاز المثالي|Using the ideal gas equation|理想气体状态方程的应用', 'يطبق $pV=nRT$ والحجم المولي.|Use $pV=nRT$ and the molar volume.|会用 $pV=nRT$ 与气体摩尔体积。', 'c-mole.gas')]),
    M('خواص المواد وتفاعلاتها|Properties and reactions|物质性质与反应', [
      P('المواد غير العضوية الشائعة|Common inorganic substances|常见无机物', 'يعرف خواص الفلزات واللافلزات وأكاسيدها وأحماضها وقواعدها وأملاحها.|Know metals, non-metals, their oxides, acids, bases and salts.|掌握金属、非金属及其氧化物、酸、碱、盐的性质。', 'c-metal.activity c-metal.flame c-metal.powder c-metal.purify c-nonmetal.element c-nonmetal.acids c-nonmetal.bleach c-acid.acid'),
      P('المركبات العضوية الأساسية|Basic organic compounds|基础有机化合物', 'يميز الهيدروكربونات ومشتقاتها وتفاعلاتها.|Tell hydrocarbons and their derivatives and reactions apart.|会辨别烃及其衍生物与反应。', 'c-org.formula c-org.homologue c-org.subst c-org.addition c-func.groups c-func.alcohol c-func.aldehyde c-func.ester'),
      P('الأكسدة والاختزال|Oxidation and reduction|氧化还原反应', 'يحدد أعداد الأكسدة والعامل المؤكسد والمختزل.|Find oxidation numbers and the oxidising and reducing agents.|会求化合价，会判断氧化剂与还原剂。', 'c-redox.identify c-redox.number c-redox.agent'),
      P('التفاعلات الأيونية والكشف عن الأيونات|Ionic reactions and tests|离子反应与检验', 'يكتب المعادلة الأيونية ويكشف عن الأيونات ويحكم على تعايشها.|Write ionic equations, test for ions and judge coexistence.|会写离子方程式，会检验离子，会判断共存。', 'c-ionic.type c-ionic.equation c-ionic.coexist c-ionic.test')]),
    M('النظريات والقوانين|Theories and laws|化学理论与规律', [
      P('بنية الذرة والقانون الدوري|Atomic structure and the periodic law|原子结构与元素周期律', 'يكتب التوزيع الإلكتروني ويقارن الخواص الدورية.|Write electron arrangements and compare periodic trends.|会写电子排布，会比较周期性变化。', 'c-atom.particles c-atom.config c-period.place c-period.trend c-period.infer'),
      P('الروابط والقوى بين الجزيئات|Bonds and forces between molecules|化学键与分子间作用力', 'يحدد نوع الرابطة ويفسر الخواص بالقوى بين الجزيئات.|Name the bond type and explain properties by intermolecular forces.|会判断化学键类型，会用分子间作用力解释性质。', 'c-bond.bond'),
      P('سرعة التفاعل والاتزان|Rate and equilibrium|反应速率与平衡', 'يحسب السرعة ويتوقع اتجاه إزاحة الاتزان.|Work out the rate and predict how the equilibrium shifts.|会求反应速率，会判断平衡移动。', 'c-rate.rate c-rate.catalyst c-rate.equil c-rate.shift'),
      P('محاليل الإلكتروليتات|Electrolyte solutions|电解质溶液', 'يميز الإلكتروليت القوي من الضعيف ويفسر تميؤ الأملاح.|Tell strong from weak electrolytes and explain salt hydrolysis.|会区分强弱电解质，会解释盐类水解。', 'c-ionic.electrolyte c-acid.hydrolysis c-acid.indicator')]),
    M('التجارب والتطبيقات|Experiments and uses|化学实验与应用', [
      P('أمان المختبر وأدواته|Laboratory safety and apparatus|实验室安全与仪器', 'يستخدم الأدوات بأمان.|Use apparatus safely.|会安全使用仪器。', 'c-lab.safety'),
      P('تحضير الغازات والكشف عنها|Making and testing gases|气体制备与检验', 'يختار طريقة التحضير والجمع والتجفيف والكشف.|Choose how to make, collect, dry and test a gas.|会选择制备、收集、干燥与检验方法。', 'c-lab.gas c-nonmetal.collect'),
      P('الفصل والتنقية|Separation and purification|分离与提纯', 'يختار طريقة الفصل المناسبة.|Choose a suitable method of separation.|会选择合适的分离方法。', 'c-lab.separate'),
      P('العمليات الصناعية|Industrial processes|工业化工流程', 'يحلل العمليات الصناعية مثل تحضير الأمونيا.|Analyse industrial processes such as making ammonia.|会分析合成氨等工业流程。', 'c-lab.industry')])] },
  chinese: { src: 'https://csca.cn', ed: '2025', time: 90, q: 80, m: [
    M('أنواع الأسئلة|Question types|题型', [
      P('التعرف على الحروف|Recognising characters|识解汉字', 'يقرأ الحرف قراءة صحيحة ويميز الحروف المتشابهة.|Read characters correctly and tell similar ones apart.|会正确认读汉字，会辨别形近字、同音字。', 'z-pinyin.tone z-pinyin.poly z-char.homophone z-char.radical'),
      P('اختيار الكلمة للفراغ|Choosing a word for the blank|选词填空', 'يختار الكلمة المناسبة لمعنى الجملة.|Choose the word that suits the sentence.|会根据句意选词。', 'z-vocab.context z-vocab.pair z-gram.particle z-gram.ba'),
      P('تمييز الكلمات|Telling words apart|辨析词语', 'يميز المترادفات والمصطلحات المتقاربة.|Tell synonyms and close terms apart.|会辨析近义词与相近术语。', 'z-syn.synonym z-syn.antonym'),
      P('إكمال فقرة بالكلمات|Completing a passage|选词成段', 'يكمل فقرة بكلمات مناسبة للسياق.|Complete a passage with words that suit the context.|会根据上下文补全短文。', 'z-read.cloze'),
      P('إكمال الجمل وربطها|Completing and linking sentences|补全语句', 'يرتب الجمل ويختار أداة الربط.|Order sentences and choose the connective.|会排列句子，会选用关联词。', 'z-order.order z-order.link'),
      P('فهم المقروء|Reading comprehension|阅读理解', 'يستخرج الفكرة الرئيسة والتفاصيل.|Find the main idea and the details.|会找主旨与细节。', 'z-read.main z-read.detail')]),
    M('موضوعات الصينية العلمية|Topics of STEM Chinese|理科中文话题', [
      P('مفاهيم الرياضيات والعلوم الأساسية|Basic mathematics and science terms|基础数理概念', 'يفهم مصطلحات الرياضيات والفيزياء والكيمياء والمختبر.|Understand terms of mathematics, physics, chemistry and the laboratory.|理解数学、物理、化学与实验术语。', 'z-sci.math z-sci.science'),
      P('محتوى المقررات والمواقف الأكاديمية|Course content and academic situations|专业课程内容与学术场景', 'يفهم لغة البرمجة والبحث ووصف التجارب والبيانات.|Understand the language of programming, research, experiments and data.|理解编程、科研、实验与数据描述的语言。', 'z-sci.academic')]),
    M('موضوعات الصينية الأدبية|Topics of humanities Chinese|文科中文话题', [
      P('مصطلحات العلوم الإنسانية|Terms of the humanities|人文社科术语', 'يفهم مصطلحات الأدب والفلسفة والقانون والسياسة والتربية والاجتماع والتاريخ والإعلام والرياضة والفنون.|Understand terms of literature, philosophy, law, politics, education, sociology, history, media, sport and the arts.|理解文学、哲学、法学、政治、教育、社会、历史、传媒、体育、艺术等术语。', 'z-hum.terms'),
      P('الثقافة والأدب الصيني|Chinese culture and literature|中国文化与文学', 'يعرف معالم الثقافة والأدب الصيني.|Know landmarks of Chinese culture and literature.|了解中国文化与文学常识。', 'z-hum.culture')])] }
};
const REVIEW = {
  'm-sets.suff': 'الشروط الكافية والضرورية لا يذكرها نص المنهج المنشور.|Sufficient and necessary conditions are not named in the published syllabus.|公布的大纲未列出充分必要条件。',
  'p-induct.ac': 'التيار المتردد والمحولات لا يذكرها نص المنهج المنشور.|Alternating current and transformers are not named in the published syllabus.|公布的大纲未列出交变电流与变压器。',
  'p-geo.lens': 'العدسات لا يذكرها نص المنهج المنشور.|Lenses are not named in the published syllabus.|公布的大纲未列出透镜。',
  'c-thermo.heat': 'الكيمياء الحرارية لا يذكرها نص المنهج المنشور.|Thermochemistry is not named in the published syllabus.|公布的大纲未列出热化学。',
  'c-electro.cell': 'الكيمياء الكهربائية لا يذكرها نص المنهج المنشور.|Electrochemistry is not named in the published syllabus.|公布的大纲未列出电化学。'
};
const at = {}; Object.keys(S).forEach(s => S[s].m.forEach((m, i) => m.p.forEach((p, j) => { p.ref = (i + 1) + '.' + (j + 1); p.c.forEach(c => { if (at[c]) throw new Error('syllabus: concept twice ' + c); at[c] = s + ' ' + p.ref; }); })));
/* the day the points above were last compared with the published syllabus on csca.cn */
const REVIEWED = '2026-12-28';
module.exports = { S, REVIEW, REVIEWED, at, inside: c => !!at[c] && !REVIEW[c] };
