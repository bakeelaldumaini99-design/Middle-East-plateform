'use strict';
/* Chemistry concepts; same form as math.js */
module.exports = C => {
  C('c-matter', 'allotrope', ['المتآصلات', 'Allotropes', '同素异形体'], '\\ce{O2},\\ \\ce{O3}', /allotrop|同素异形/i,
    ['مادتان من العنصر نفسه بشكلين مختلفين.', 'Two forms of the same element.', '同种元素的不同单质。'],
    ['الخلط بينها وبين النظائر أو المركبات المتشابهة.', 'Confusing them with isotopes or similar compounds.', '与同位素或化合物混淆。'],
    ['كلا المادتين يجب أن تكون عنصرًا نقيًا من نوع واحد: O₂ وO₃، ألماس وجرافيت.', 'Both must be pure forms of one element: O₂ and O₃, diamond and graphite.', '两者都必须是同一元素的单质：O₂ 与 O₃、金刚石与石墨。']);
  C('c-matter', 'change', ['التغيّر الفيزيائي والكيميائي', 'Physical and chemical change', '物理变化与化学变化'], '\\text{new substance}\\Rightarrow\\text{chemical}', /chemical change|physical change|property|变化|性质/i,
    ['يُسأل أي تغيّر أو خاصية كيميائي.', 'You are asked which change or property is chemical.', '问哪个是化学变化或化学性质。'],
    ['عدّ الانصهار أو الذوبان تغيرًا كيميائيًا.', 'Calling melting or dissolving a chemical change.', '把熔化或溶解当成化学变化。'],
    ['اسأل: هل تكوّنت مادة جديدة؟', 'Ask: has a new substance formed?', '问自己：有新物质生成吗？']);
  C('c-matter', 'pure', ['المادة النقية والمخلوط', 'Pure substances and mixtures', '纯净物与混合物'], '\\text{one formula}\\Rightarrow\\text{pure}', /pure substance|mixture|纯净物|混合物/i,
    ['يُسأل أيها نقي أو مخلوط.', 'You are asked which is pure or a mixture.', '问哪个是纯净物或混合物。'],
    ['عدّ الهواء أو ماء البحر أو السبيكة مادة نقية.', 'Calling air, sea water or an alloy pure.', '把空气、海水或合金当成纯净物。'],
    ['إن استطعت كتابة صيغة واحدة لها فهي نقية.', 'If one formula describes it, it is pure.', '能写出唯一化学式的就是纯净物。']);
  C('c-matter', 'oxide', ['الأكاسيد وتصنيف المركبات', 'Oxides and classes of compounds', '氧化物与物质分类'], '\\ce{X_aO_b}', /oxide(?! )|an oxide|classif.*compound|氧化物/i,
    ['يُسأل أي مادة أكسيد.', 'You are asked which substance is an oxide.', '问哪种物质是氧化物。'],
    ['عدّ كل مركب فيه أكسجين أكسيدًا مثل KClO₃.', 'Calling any compound with oxygen an oxide, such as KClO₃.', '把含氧化合物如 KClO₃ 当成氧化物。'],
    ['عنصران فقط أحدهما الأكسجين.', 'Exactly two elements, one of them oxygen.', '只含两种元素，其中一种是氧。']);
  C('c-matter', 'reaction', ['أنواع التفاعلات الأساسية', 'Basic reaction types', '基本反应类型'], ['\\ce{A + B -> AB}', '\\ce{AB -> A + B}'], /reaction|反应/i,
    ['معادلات والمطلوب: اتحاد أو تفكك أو إحلال.', 'Equations to be named: combination, decomposition, displacement.', '给出方程式，判断化合、分解、置换。'],
    ['الخلط بين الإحلال البسيط والمزدوج.', 'Mixing single and double displacement.', '混淆置换反应与复分解反应。'],
    ['مادة واحدة في الطرف الأيسر ← تفكك؛ عنصر + مركب ← إحلال بسيط.', 'One reactant means decomposition; element plus compound means single displacement.', '左边一种物质是分解；单质加化合物是置换。']);
  C('c-matter', 'name', ['الصيغ والتسمية وأدوات المختبر', 'Formulas, names and apparatus', '化学式、命名与仪器'], '\\ce{NaNO2}', null,
    ['اسم وصيغة أو صورة أداة مختبر.', 'A name and formula, or a piece of apparatus.', '名称与化学式配对，或辨认仪器。'],
    ['الخلط بين نتريت ونترات، وكبريتيت وكبريتات.', 'Mixing nitrite with nitrate, sulfite with sulfate.', '混淆亚硝酸盐与硝酸盐、亚硫酸盐与硫酸盐。'],
    ['‎-ate أكثر أكسجينًا من ‎-ite.', '“-ate” has more oxygen than “-ite”.', '-ate 比 -ite 含氧多。'], { last: 1 });
  C('c-func', 'aldehyde', ['الألدهيد واختباراه', 'Aldehydes and their tests', '醛基的检验'], '\\ce{RCHO + 2Cu(OH)2 -> RCOOH + Cu2O + 2H2O}', /Cu2O|Cu\(OH\)2|silver mirror|acetaldehyde|aldehyde|银镜|醛/i,
    ['راسب أحمر أو مرآة فضة أو تمييز بين كحول وألدهيد.', 'A red precipitate, a silver mirror, or telling an alcohol from an aldehyde.', '砖红色沉淀、银镜，或区分醇与醛。'],
    ['نسيان أن الجلوكوز يعطي النتيجة نفسها.', 'Forgetting that glucose gives the same result.', '忘记葡萄糖也有同样反应。'],
    ['راسب أحمر أو مرآة فضة ← توجد مجموعة ‎–CHO.', 'Red precipitate or silver mirror means a –CHO group.', '出现砖红色沉淀或银镜，说明有 –CHO。']);
  C('c-func', 'ester', ['الأسترة والحموض العضوية', 'Esterification and organic acids', '酯化反应与羧酸'], '\\ce{CH3COOH + C2H5OH <=> CH3COOC2H5 + H2O}', /ester|acetate|acetic|hydroly|酯|乙酸|水解/i,
    ['حمض عضوي مع كحول، أو اسم ينتهي بـ acetate.', 'An organic acid with an alcohol, or a name ending in acetate.', '羧酸与醇反应，或名称含“酯”。'],
    ['الظن أن الأكسجين في الماء يأتي من الكحول.', 'Thinking the water’s oxygen comes from the alcohol.', '以为水中的氧来自醇。'],
    ['الحمض يفقد OH والكحول يفقد H.', 'The acid loses OH and the alcohol loses H.', '酸脱羟基，醇脱氢。']);
  C('c-func', 'alcohol', ['الكحولات والفينول', 'Alcohols and phenol', '醇与酚'], '\\ce{2ROH + 2Na -> 2RONa + H2}', /CH3CH2OH|ethanol|phenol|alcohol|excess Na|乙醇|苯酚|醇/i,
    ['مجموعة OH، أو تفاعل مع الصوديوم.', 'An OH group, or a reaction with sodium.', '含羟基，或与钠反应。'],
    ['الظن أن الفينول يغيّر لون عباد الشمس؛ حموضته ضعيفة جدًا.', 'Expecting phenol to change litmus; it is far too weak an acid.', '以为苯酚能使石蕊变色，其酸性太弱。'],
    ['كل مولي OH يعطي نصف مول هيدروجين مع الصوديوم.', 'Each mole of OH gives half a mole of H₂ with sodium.', '1 mol 羟基与钠生成 0.5 mol 氢气。']);
  C('c-func', 'groups', ['المجموعات الوظيفية والتعرف على المركب', 'Functional groups and identification', '官能团与有机物鉴别'], '\\ce{-OH},\\ \\ce{-CHO},\\ \\ce{-COOH}', null,
    ['مطابقة اسم بصيغة، أو تمييز بين مركبات عضوية.', 'Matching a name to a formula, or telling organic compounds apart.', '名称与结构配对，或鉴别有机物。'],
    ['قراءة ‎COOH كأنها ألدهيد.', 'Reading COOH as an aldehyde.', '把 –COOH 看成醛基。'],
    ['حدّد المجموعة الوظيفية أولًا ثم اسم السلسلة.', 'Find the functional group first, then the chain.', '先找官能团，再看碳链。'], { last: 1 });
  C('c-redox', 'number', ['عدد التأكسد', 'Oxidation numbers', '化合价'], '\\sum(\\text{oxidation numbers})=0', /oxidation (?:state|number)|化合价|\+5/i,
    ['يُطلب عدد تأكسد ذرة في مركب أو أيون.', 'The oxidation number of an atom in a compound or ion is asked.', '求化合物或离子中某元素的化合价。'],
    ['نسيان ضرب العدد في عدد الذرات، أو شحنة الأيون.', 'Forgetting to multiply by the number of atoms, or the ion’s charge.', '忘记乘原子个数或计入离子电荷。'],
    ['ابدأ بـ O = −2 وH = +1 والقلويات +1، ثم أكمل ليكون المجموع صفرًا.', 'Start with O −2, H +1, alkali metals +1, then complete to zero.', '先定 O 为 −2、H 为 +1、碱金属 +1，再凑零。']);
  C('c-redox', 'agent', ['العامل المؤكسد والمختزل', 'Oxidising and reducing agents', '氧化剂与还原剂'], '\\text{oxidised}\\Leftrightarrow\\text{loses }e^-', /agent|oxidi[sz]es|oxidizing|oxidising|can oxidi|reducing|strength|氧化剂|还原剂|氧化性/i,
    ['يُسأل أي مادة تؤكسد أو تختزل.', 'You are asked which substance oxidises or reduces.', '问哪种物质是氧化剂或还原剂。'],
    ['عكس المعنى: العامل المؤكسد هو الذي يُختزل.', 'Reversing it: the oxidising agent is the one that is reduced.', '弄反：氧化剂自身被还原。'],
    ['ارتفع عدد التأكسد ← مختزل، انخفض ← مؤكسد.', 'Number goes up: reducing agent. Down: oxidising agent.', '化合价升高的是还原剂，降低的是氧化剂。'], { pre: ['c-redox.number'] });
  C('c-redox', 'identify', ['تمييز تفاعل الأكسدة والاختزال', 'Recognising redox reactions', '氧化还原反应的判断'], '\\Delta(\\text{oxidation number})\\ne 0', null,
    ['معادلات والمطلوب أيها أكسدة واختزال.', 'Equations, asked which is redox.', '给出反应，判断哪个是氧化还原反应。'],
    ['عدّ كل تفاعل فيه أكسجين أكسدة واختزالًا.', 'Calling every reaction with oxygen redox.', '以为有氧参加就是氧化还原反应。'],
    ['وجود عنصر حر في طرف واحد يعني غالبًا أكسدة واختزال.', 'A free element on one side almost always means redox.', '反应中有单质参加或生成，通常就是氧化还原。'], { last: 1, pre: ['c-redox.number'] });
  C('c-sol', 'solubility', ['الذوبانية والمحلول المشبع', 'Solubility and saturated solutions', '溶解度与饱和溶液'], ['S=\\frac{m_{solute}}{m_{water}}\\times 100', 'w=\\frac{S}{100+S}'], /saturated|solubility|salt.lake|饱和|溶解度/i,
    ['كلمة مشبع أو ذوبانية، أو منحنى مع الحرارة.', 'The words saturated or solubility, or a temperature curve.', '出现饱和、溶解度或溶解度曲线。'],
    ['حساب الذائب الزائد الذي لم يذب ضمن المحلول.', 'Counting undissolved solid as part of the solution.', '把未溶解的固体也算进溶液。'],
    ['قارن أولًا ما يمكن أن يذوب مع ما أضيف وخذ الأصغر.', 'Compare what can dissolve with what was added; take the smaller.', '先比较最多能溶多少和加入多少，取较小者。']);
  C('c-sol', 'kind', ['المحاليل والمستحلبات والغرويات', 'Solutions, emulsions and colloids', '溶液、乳浊液与胶体'], '\\text{uniform and stable}\\Rightarrow\\text{solution}', /which is (?:a solution|an emulsion)|forms a|homogeneous|colloid|emulsion|溶液的是|乳浊|胶体|Tyndall|suspension/i,
    ['يُسأل أي خليط محلول أو مستحلب أو غروي.', 'You are asked which mixture is a solution, emulsion or colloid.', '问哪个是溶液、乳浊液或胶体。'],
    ['عدّ الحليب أو الزيت مع الماء محلولًا.', 'Calling milk or oil in water a solution.', '把牛奶或油水混合物当成溶液。'],
    ['المحلول متجانس وشفاف ولا يترسب.', 'A solution is uniform, clear and does not settle.', '溶液均一、透明、不沉降。']);
  C('c-sol', 'lab', ['قياس السوائل وتحضير المحلول', 'Measuring liquids and preparing solutions', '量液与配制溶液'], 'c=\\frac{n}{V}', /instrument|reading|measuring cylinder|volumetric|dilut|prepare|量筒|容量瓶|配制|读数|稀释/i,
    ['أداة قياس أو خطوات تحضير أو تخفيف.', 'A measuring instrument, preparation steps or a dilution.', '量器、配制步骤或稀释。'],
    ['النظر إلى أعلى السائل بدل أدنى التقعر.', 'Reading the top of the liquid instead of the bottom of the meniscus.', '读液面边缘而不是凹液面最低处。'],
    ['في التخفيف: c₁V₁ = c₂V₂.', 'For a dilution: c₁V₁ = c₂V₂.', '稀释时 c₁V₁=c₂V₂。']);
  C('c-sol', 'molar', ['التركيز المولي', 'Molar concentration', '物质的量浓度'], ['c=\\frac{n}{V}', 'c_1V_1+c_2V_2=cV'], null,
    ['كتلة أو مولات مع حجم محلول باللتر.', 'A mass or moles with a volume of solution in litres.', '给出质量或物质的量与溶液体积。'],
    ['الظن أن أخذ جزء من المحلول يغيّر تركيزه.', 'Thinking that taking a sample changes the concentration.', '以为取出一部分溶液浓度会变。'],
    ['التركيز لا يتغير عند أخذ عينة؛ ولعدد الأيونات اضرب في معاملها.', 'Taking a sample leaves the concentration unchanged; for ions multiply by their subscript.', '取出部分浓度不变；求离子数要乘下标。'], { last: 1 });
  C('c-metal', 'flame', ['اختبار اللهب', 'Flame tests', '焰色试验'], '\\ce{Na}:\\text{yellow},\\ \\ce{K}:\\text{violet},\\ \\ce{Cu}:\\text{green}', /flame|cobalt|焰色|火焰/i,
    ['لون لهب ملح أو زجاج أزرق.', 'The flame colour of a salt, or blue cobalt glass.', '盐的焰色或蓝色钴玻璃。'],
    ['الظن أن تغير اللون تفاعل كيميائي.', 'Thinking the colour is a chemical reaction.', '以为焰色反应是化学变化。'],
    ['صوديوم أصفر، بوتاسيوم بنفسجي (عبر زجاج أزرق)، نحاس أخضر.', 'Sodium yellow, potassium violet (through blue glass), copper green.', '钠黄、钾紫（隔蓝色钴玻璃）、铜绿。']);
  C('c-metal', 'powder', ['استنتاج مسحوق مجهول', 'Identifying an unknown powder', '未知白色粉末的推断'], '\\ce{BaCO3 + 2HCl -> BaCl2 + H2O + CO2}', /powder|unclear labels|白色粉末|粉末/i,
    ['مسحوق أبيض يُختبر بالماء ثم الحمض ثم كاشف آخر.', 'A white powder tested with water, then acid, then another reagent.', '白色粉末依次加水、酸和其他试剂。'],
    ['نسيان أن كبريتات الباريوم لا تذوب حتى في الحمض.', 'Forgetting that barium sulfate does not dissolve even in acid.', '忘记硫酸钡不溶于酸。'],
    ['فقاعات مع الحمض ← كربونات؛ راسب أبيض لا يذوب في الحمض ← كبريتات باريوم.', 'Bubbles with acid mean carbonate; a white solid that stays in acid is barium sulfate.', '加酸冒泡是碳酸盐；不溶于酸的白色沉淀是硫酸钡。']);
  C('c-metal', 'purify', ['تنقية الأملاح وإزالة الشوائب', 'Removing impurities', '除杂'], '\\ce{2NaHCO3 ->[\\Delta] Na2CO3 + H2O + CO2}', /remove|除去|除杂/i,
    ['كمية قليلة من مادة تُزال من أخرى.', 'A small amount of one substance to be removed from another.', '除去某物质中的少量杂质。'],
    ['إضافة كاشف يُدخل شائبة جديدة.', 'Adding a reagent that brings in a new impurity.', '加入的试剂带入了新杂质。'],
    ['اختر ما يحوّل الشائبة إلى المادة المطلوبة نفسها.', 'Choose what turns the impurity into the wanted substance itself.', '优先选能把杂质转化为目标物的方法。']);
  C('c-metal', 'activity', ['نشاط الفلزات وتفاعلاتها', 'Reactivity of metals', '金属的活动性与反应'], '\\ce{2Al + 2NaOH + 2H2O -> 2NaAlO2 + 3H2}', null,
    ['فلز مع حمض أو قاعدة أو ملح، أو ترتيب نشاط.', 'A metal with an acid, base or salt, or a reactivity order.', '金属与酸、碱、盐反应或活动性比较。'],
    ['نسيان أن الألمنيوم يتفاعل مع الحمض والقاعدة معًا.', 'Forgetting that aluminium reacts with both acids and bases.', '忘记铝既与酸又与碱反应。'],
    ['Al وأكسيده وهيدروكسيده تتفاعل مع الطرفين.', 'Al, its oxide and its hydroxide react with both.', '铝及其氧化物、氢氧化物两边都反应。'], { last: 1 });
  C('c-ionic', 'electrolyte', ['المواد الإلكتروليتية', 'Electrolytes', '电解质与非电解质'], '\\ce{NaCl -> Na+ + Cl-}', /electrolyte|电解质/i,
    ['يُسأل أي مادة إلكتروليت قوي أو ضعيف أو غير إلكتروليت.', 'You are asked for an electrolyte, strong or weak, or a non-electrolyte.', '问哪种物质是强、弱电解质或非电解质。'],
    ['عدّ الفلز أو المحلول إلكتروليتًا؛ هو وصف لمركب نقي.', 'Calling a metal or a solution an electrolyte; the term is for a pure compound.', '把金属或溶液当成电解质，应是纯净化合物。'],
    ['احذف العناصر والمخاليط أولًا، ثم ابحث عن حمض أو قاعدة أو ملح.', 'Remove elements and mixtures, then look for an acid, base or salt.', '先排除单质和混合物，再找酸、碱、盐。']);
  C('c-ionic', 'coexist', ['تعايش الأيونات', 'Coexistence of ions', '离子共存'], '\\ce{H+ + OH- -> H2O}', /coexist|共存/i,
    ['مجموعات أيونات وشرط مثل عديم اللون أو pH.', 'Groups of ions with a condition such as colourless or a pH.', '给出离子组与条件（无色或某 pH）。'],
    ['إهمال الشرط: أيون ملوّن في محلول عديم اللون.', 'Ignoring the condition, such as a coloured ion in a colourless solution.', '忽略条件，如无色溶液中出现有色离子。'],
    ['ابحث عن زوج يعطي راسبًا أو غازًا أو ماء؛ وجوده يستبعد المجموعة.', 'Look for a pair that gives a solid, a gas or water; it rules the set out.', '找能生成沉淀、气体或水的一对，有就排除。']);
  C('c-ionic', 'test', ['الكشف عن الأيونات', 'Testing for ions', '离子的检验'], ['\\ce{Ag+ + Cl- -> AgCl}', '\\ce{Ba^2+ + SO4^2- -> BaSO4}'], /test for|detect|white precipitate|unknown solution|to remove|检验|沉淀|鉴别/i,
    ['كاشف وراسب أبيض، أو كيف نكشف عن أيون.', 'A reagent and a white precipitate, or how to test for an ion.', '试剂与白色沉淀，或如何检验某离子。'],
    ['نسيان الحمض الذي يمنع لبس الكربونات.', 'Forgetting the acid that rules out carbonate.', '忘记加酸排除碳酸根的干扰。'],
    ['الكلوريد: ‎AgNO₃ + ‎HNO₃؛ الكبريتات: ‎HCl ثم ‎BaCl₂.', 'Chloride: AgNO₃ with HNO₃. Sulfate: HCl, then BaCl₂.', '氯离子：AgNO₃ 加稀硝酸；硫酸根：先 HCl 后 BaCl₂。']);
  C('c-ionic', 'type', ['تصنيف التفاعل: تعادل وتبادل', 'Neutralisation and double displacement', '中和反应与复分解反应'], '\\ce{HCl + NaOH -> NaCl + H2O}', /which type|classified|reaction type|反应类型|属于/i,
    ['حمض مع قاعدة والمطلوب نوع التفاعل.', 'An acid with a base, asked for the reaction type.', '酸与碱反应，问反应类型。'],
    ['عدّه أكسدة واختزالًا؛ لا تتغير أعداد التأكسد.', 'Calling it redox; no oxidation number changes.', '误认为氧化还原，其实化合价不变。'],
    ['مركبان يتبادلان ← إحلال مزدوج، وحمض + قاعدة منه.', 'Two compounds swap partners: double displacement; acid + base is one case.', '两种化合物互换成分是复分解，酸碱中和属于其中。']);
  C('c-ionic', 'equation', ['المعادلة الأيونية', 'Ionic equations', '离子方程式'], '\\ce{CO3^2- + 2H+ -> H2O + CO2}', null,
    ['معادلات أيونية والمطلوب الصحيح منها أو التركيز بعد الخلط.', 'Ionic equations to judge, or concentrations after mixing.', '判断离子方程式正误，或混合后的浓度。'],
    ['تفكيك مادة غير ذائبة أو حمض ضعيف إلى أيونات.', 'Splitting an insoluble solid or a weak acid into ions.', '把难溶物或弱酸拆成离子。'],
    ['فكّك فقط الأحماض والقواعد القوية والأملاح الذائبة، ثم وازن الشحنة.', 'Split only strong acids, strong bases and soluble salts, then balance charge.', '只拆强酸、强碱和可溶盐，再查电荷守恒。'], { last: 1 });
  C('c-acid', 'ph', ['حساب الرقم الهيدروجيني', 'Calculating pH', 'pH 的计算'], ['pH=-\\lg[\\ce{H+}]', '[\\ce{H+}][\\ce{OH-}]=10^{-14}'], /\bpH\b/,
    ['تركيز حمض أو قاعدة والمطلوب pH.', 'A concentration of acid or base, asked for the pH.', '已知酸碱浓度，求 pH。'],
    ['نسيان أن حمض الكبريتيك يعطي هيدروجينين.', 'Forgetting that sulfuric acid gives two H⁺.', '忘记硫酸电离出两个氢离子。'],
    ['للقاعدة احسب pOH ثم اطرحه من ١٤.', 'For a base find pOH and subtract from 14.', '碱先求 pOH，再用 14 减。']);
  C('c-acid', 'indicator', ['الكواشف وتمييز الحموضة', 'Indicators', '酸碱指示剂'], '\\text{phenolphthalein: red when }pH>8.2', /phenolphthalein|litmus|indicator|酚酞|石蕊/i,
    ['فينولفثالين أو عباد الشمس ولون.', 'Phenolphthalein or litmus and a colour.', '酚酞、石蕊的颜色变化。'],
    ['الظن أن الفينولفثالين يتلون في الحمض.', 'Expecting phenolphthalein to colour in acid.', '以为酚酞遇酸变色。'],
    ['الفينولفثالين أحمر في القاعدة فقط؛ عباد الشمس أحمر للحمض وأزرق للقاعدة.', 'Phenolphthalein is red only in base; litmus is red in acid, blue in base.', '酚酞只在碱中变红；石蕊遇酸红、遇碱蓝。']);
  C('c-acid', 'hydrolysis', ['تميّؤ الأملاح', 'Salt hydrolysis', '盐类的水解'], '\\ce{CH3COO- + H2O <=> CH3COOH + OH-}', /salt|hydroly|acetate|Which (?:aqueous )?solution is (?:acidic|basic)|盐|水解/i,
    ['ملح والمطلوب هل محلوله حمضي أم قاعدي.', 'A salt, asked whether its solution is acidic or basic.', '给出盐，判断溶液酸碱性。'],
    ['الظن أن كل محلول ملح متعادل.', 'Assuming every salt solution is neutral.', '以为盐溶液都是中性。'],
    ['من الأقوى؟ حمض قوي + قاعدة ضعيفة ← حمضي، والعكس قاعدي.', 'The stronger parent wins: strong acid with weak base is acidic, and the reverse is basic.', '谁强显谁性，谁弱谁水解。']);
  C('c-acid', 'acid', ['خواص الأحماض والقواعد والتعادل', 'Acids, bases and neutralisation', '酸、碱的性质与中和'], '\\ce{H+ + OH- -> H2O}', null,
    ['عبارات عن الأحماض، أو معادلة تعادل.', 'Statements about acids, or a neutralisation equation.', '关于酸的说法，或中和反应方程式。'],
    ['الظن أن كل حمض يحوي أكسجين.', 'Thinking every acid contains oxygen.', '以为酸都含氧。'],
    ['التعادل: حمض + قاعدة ← ملح + ماء فقط.', 'Neutralisation: acid plus base gives only salt and water.', '中和反应：酸加碱只生成盐和水。'], { last: 1 });
  C('c-nonmetal', 'collect', ['جمع الغازات وتجفيفها وتنقيتها', 'Collecting, drying and purifying gases', '气体的收集、干燥与净化'], 'M>29\\Rightarrow\\text{upward displacement of air}', /collect|dry|purif|remove a small|impurit|收集|干燥|除去/i,
    ['كيف يُجمع غاز أو يُجفف أو تُزال شوائبه.', 'How to collect, dry or purify a gas.', '如何收集、干燥或净化气体。'],
    ['جمع الأمونيا فوق الماء؛ وهي شديدة الذوبان.', 'Collecting ammonia over water; it is very soluble.', '用排水法收集氨气，它极易溶于水。'],
    ['لا يذوب ← فوق الماء؛ أثقل من الهواء ← إزاحة الهواء إلى أعلى.', 'Insoluble: over water. Denser than air: upward displacement.', '难溶用排水法，比空气重用向上排空气法。']);
  C('c-nonmetal', 'bleach', ['التبييض والأكسدة', 'Bleaching', '漂白性'], '\\ce{Cl2 + H2O <=> HCl + HClO}', /bleach|漂白/i,
    ['يُسأل أي مادة تبيّض ولماذا.', 'You are asked which substance bleaches, and how.', '问哪种物质有漂白性及原理。'],
    ['الظن أن SO₂ يبيّض بالأكسدة مثل البقية.', 'Thinking SO₂ bleaches by oxidation like the others.', '以为 SO₂ 也是靠氧化漂白。'],
    ['SO₂ يتحد مع الصبغة ويعود لونها بالتسخين؛ البقية تؤكسدها نهائيًا.', 'SO₂ combines with the dye and the colour returns on heating; the others oxidise it for good.', 'SO₂ 是化合漂白，加热复色；其余为氧化漂白。']);
  C('c-nonmetal', 'acids', ['حمض الكبريتيك والنيتريك المركزان', 'Concentrated sulfuric and nitric acids', '浓硫酸与浓硝酸'], '\\ce{Cu + 2H2SO4 -> CuSO4 + SO2 + 2H2O}', /H2SO4|nitric|HNO3|strong acids|浓硫酸|浓硝酸/i,
    ['كلمة «مركّز» مع حمض الكبريتيك أو النيتريك.', 'The word “concentrated” with sulfuric or nitric acid.', '出现浓硫酸或浓硝酸。'],
    ['الخلط بين امتصاص الماء (تجفيف) ونزعه من المركبات.', 'Mixing up absorbing water (drying) and dehydrating a compound.', '混淆吸水性与脱水性。'],
    ['تجفيف غاز ← امتصاص؛ تفحّم السكر ← نزع ماء؛ مع النحاس ← أكسدة.', 'Drying a gas: absorbs water. Charring sugar: dehydrates. With copper: oxidises.', '干燥气体是吸水性，使糖炭化是脱水性，与铜是氧化性。']);
  C('c-nonmetal', 'element', ['الغازات وخواصها وكشفها', 'Gases: properties and identification', '常见气体的性质与检验'], '\\ce{CO2 + Ca(OH)2 -> CaCO3 + H2O}', null,
    ['لون غاز أو رائحته أو كشفه، أو استنتاج عنصر من وصف.', 'A gas’s colour, smell or test, or deducing an element from a description.', '气体的颜色、气味、检验，或由描述推断元素。'],
    ['الظن أن تعكّر ماء الجير يحدث مع CO.', 'Thinking CO also turns lime water milky.', '以为 CO 也能使石灰水变浑浊。'],
    ['أخضر مصفر ← كلور؛ يزرّق ورقة عباد الشمس ← أمونيا.', 'Yellow-green is chlorine; turning litmus blue is ammonia.', '黄绿色是氯气，使湿润石蕊变蓝的是氨气。'], { last: 1 });
  C('c-period', 'infer', ['استنتاج عناصر من المعلومات', 'Deducing unknown elements', '元素推断'], '\\text{outer electrons}\\to\\text{group}', /X, Y|elements U|\$X\$|directly above|short.period|短周期|推断/i,
    ['عناصر برموز X وY وZ مع معلومات عن مواقعها.', 'Elements called X, Y, Z with clues about their positions.', '用 X、Y、Z 表示的元素及位置线索。'],
    ['بناء كل الاستنتاج على تخمين أول خاطئ.', 'Building the whole deduction on a wrong first guess.', '第一步猜错导致全盘皆错。'],
    ['ابدأ بأوضح معلومة (لون غاز، ضعف الإلكترونات) ثم ارسم جزءًا من الجدول.', 'Start with the clearest clue, then sketch a piece of the table.', '从最明显的线索入手，画出局部周期表。'], { pre: ['c-period.place', 'c-period.trend'] });
  C('c-period', 'trend', ['تدرّج نصف القطر والنشاط', 'Trends: radius and reactivity', '周期律：半径与金属性'], 'r:\\ \\leftarrow\\text{ larger},\\ \\downarrow\\text{ larger}', /radius|loses electrons|reactive|metallic|increasing|electronegativ|半径|金属性|失电子/i,
    ['مقارنة نصف قطر أو نشاط بين عناصر.', 'Comparing radius or reactivity between elements.', '比较原子半径或金属性。'],
    ['الظن أن نصف القطر يزيد من اليسار إلى اليمين.', 'Thinking the radius grows from left to right.', '以为同周期从左到右半径增大。'],
    ['الأكبر في أسفل اليسار، والأصغر في أعلى اليمين.', 'Largest at the bottom left, smallest at the top right.', '左下角半径最大，右上角最小。'], { pre: ['c-period.place'] });
  C('c-period', 'place', ['الموقع في الجدول الدوري', 'Position in the periodic table', '元素在周期表中的位置'], '\\text{period}=\\text{shells},\\ \\text{group}=\\text{outer }e^-', null,
    ['عدد ذري والمطلوب الدورة والمجموعة، أو العكس.', 'An atomic number, asked for period and group, or the reverse.', '由原子序数求周期和族，或反之。'],
    ['الخلط بين الدورة والمجموعة.', 'Mixing up period and group.', '混淆周期与族。'],
    ['وزّع الإلكترونات ٢، ٨، ٨: عدد المستويات دورة، والأخير مجموعة.', 'Fill 2, 8, 8: number of shells is the period, the last count is the group.', '按 2、8、8 排布：层数即周期，最外层电子数即主族。'], { last: 1 });
  C('c-org', 'homologue', ['المتشاكلات والسلسلة المتجانسة', 'Homologous series', '同系物'], '\\ce{C_nH_{2n+2}}', /homolog|同系物/i,
    ['مركبان يختلفان بمجموعة CH₂ أو أكثر.', 'Two compounds differing by one or more CH₂ groups.', '两种物质相差若干个 CH₂。'],
    ['الاكتفاء بفرق CH₂ مع اختلاف المجموعة الوظيفية.', 'Accepting a CH₂ difference when the functional groups differ.', '只看相差 CH₂，忽略官能团不同。'],
    ['المجموعة نفسها أولًا، ثم الفرق CH₂.', 'Same functional group first, then a CH₂ difference.', '先看官能团相同，再看相差 CH₂。']);
  C('c-org', 'subst', ['تفاعل الاستبدال', 'Substitution reactions', '取代反应'], '\\ce{CH4 + Cl2 -> CH3Cl + HCl}', /substitution|under light|取代|光照/i,
    ['ذرة تحل محل ذرة هيدروجين، وغالبًا مع ضوء.', 'One atom replaces a hydrogen, often with light.', '一个原子取代氢原子，常需光照。'],
    ['استخدام ماء الكلور بدل غاز الكلور.', 'Using chlorine water instead of chlorine gas.', '用氯水代替氯气。'],
    ['ناتجان في الطرف الأيمن ← استبدال؛ ناتج واحد ← إضافة.', 'Two products means substitution; one product means addition.', '生成两种产物是取代，一种是加成。']);
  C('c-org', 'addition', ['تفاعل الإضافة والتمييز بالبروم', 'Addition and the bromine test', '加成反应与溴的褪色'], '\\ce{CH2=CH2 + Br2 -> CH2BrCH2Br}', /addition|bromine|permanganate|decolou?ri|加成|溴|高锰酸钾/i,
    ['رابطة مزدوجة، أو اختفاء لون البروم أو البرمنجنات.', 'A double bond, or bromine or permanganate losing its colour.', '有双键，或溴、高锰酸钾褪色。'],
    ['الظن أن البنزين يزيل لون البروم في ‎CCl₄.', 'Expecting benzene to decolourise bromine in CCl₄.', '以为苯能使溴的四氯化碳溶液褪色。'],
    ['ابحث عن C=C أو C≡C في الصيغة.', 'Look for C=C or C≡C in the formula.', '在结构中找碳碳双键或三键。']);
  C('c-org', 'formula', ['الصيغ والاحتراق والتسمية', 'Formulas, combustion and naming', '有机物的分子式、燃烧与命名'], '\\ce{C_xH_y + (x+\\frac{y}{4})O2 -> xCO2 + \\frac{y}{2}H2O}', null,
    ['كتلتا CO₂ وH₂O والمطلوب الصيغة، أو صيغة والمطلوب اسمها.', 'Masses of CO₂ and H₂O giving a formula, or a formula to be named.', '由 CO₂ 和 H₂O 的质量求分子式，或命名。'],
    ['نسيان ضرب مولات الماء في ٢ لإيجاد الهيدروجين.', 'Forgetting to double the moles of water to get hydrogen.', '求氢时忘记把水的物质的量乘 2。'],
    ['مولات الماء أكثر من ‎CO₂ ← ألكان.', 'More moles of water than CO₂ means an alkane.', '水的物质的量大于 CO₂ 则为烷烃。'], { last: 1 });
  C('c-rate', 'catalyst', ['العامل الحفّاز', 'Catalysts', '催化剂'], '\\ce{2H2O2 ->[MnO2] 2H2O + O2}', /^(?!.*To increase a reaction rate).*(?:catalys|催化剂)/i,
    ['كلمة عامل حفّاز أو تحضير الأكسجين.', 'The word catalyst, or the preparation of oxygen.', '出现催化剂或制取氧气。'],
    ['الظن أنه يزيد كمية الناتج أو يحرّك الاتزان.', 'Thinking it increases the yield or shifts the equilibrium.', '以为催化剂能提高产率或使平衡移动。'],
    ['يغيّر السرعة فقط، وكتلته لا تتغير.', 'It changes only the rate, and its mass stays the same.', '只改变速率，自身质量不变。']);
  C('c-rate', 'shift', ['انزياح الاتزان: مبدأ لوشاتلييه', 'Shifting equilibrium: Le Chatelier', '平衡移动：勒夏特列原理'], '\\text{system opposes the change}', /shift|move|移动/i,
    ['تغيير في الضغط أو الحرارة أو التركيز والسؤال عن الاتجاه.', 'A change of pressure, temperature or concentration, asked for the direction.', '改变压强、温度或浓度，问平衡移动方向。'],
    ['عدّ المادة الصلبة مؤثرة، أو إهمال عدد مولات الغاز.', 'Counting a solid, or ignoring the moles of gas.', '把固体算进去，或忽略气体物质的量。'],
    ['رفع الضغط ← الجهة الأقل غازًا؛ رفع الحرارة ← الجهة الماصّة.', 'Higher pressure goes to fewer gas moles; higher temperature to the endothermic side.', '加压向气体少的方向，升温向吸热方向。'], { pre: ['c-rate.equil'] });
  C('c-rate', 'equil', ['حالة الاتزان وثابته', 'The equilibrium state', '化学平衡状态'], ['v_{f}=v_{r}', 'K=\\frac{[C]^c}{[A]^a[B]^b}'], /equilibrium|平衡/i,
    ['عبارة «عند الاتزان» وأي كميات متساوية أو ثابتة.', 'The words “at equilibrium” and which quantities are equal or constant.', '“达到平衡时”，问哪些量相等或不变。'],
    ['الظن أن التراكيز تصبح متساوية.', 'Thinking the concentrations become equal.', '以为平衡时各浓度相等。'],
    ['المتساوي هو السرعتان؛ أما التراكيز فثابتة لا متساوية.', 'What is equal is the two rates; concentrations are constant, not equal.', '相等的是正逆速率，浓度只是不变。']);
  C('c-rate', 'rate', ['سرعة التفاعل والعوامل المؤثرة', 'Reaction rate', '化学反应速率'], ['v=\\frac{\\Delta c}{\\Delta t}', 'v_A:v_B=a:b'], null,
    ['تغيّر كمية في زمن، أو طرق تسريع التفاعل.', 'A change in amount over time, or ways to speed up a reaction.', '一定时间内量的变化，或如何加快反应。'],
    ['نسيان القسمة على الحجم.', 'Forgetting to divide by the volume.', '忘记除以体积。'],
    ['احسب سرعة مادة واحدة ثم حوّلها بنسبة المعاملات.', 'Find one rate, then convert with the coefficients.', '先求一种物质的速率，再按系数比换算。'], { last: 1 });
  C('c-bond', 'bond', ['الروابط الأيونية والتساهمية', 'Ionic and covalent bonds', '离子键与共价键'], '\\ce{NaOH}:\\ \\text{ionic + covalent}', null,
    ['يُسأل عن نوع الروابط في مادة.', 'You are asked which bonds a substance contains.', '问物质中含有哪种化学键。'],
    ['نسيان الروابط التساهمية داخل الأيون مثل OH⁻ وNH₄⁺.', 'Forgetting the covalent bonds inside ions such as OH⁻ and NH₄⁺.', '忘记 OH⁻、NH₄⁺ 内部有共价键。'],
    ['فلز + لافلز ← أيونية؛ أيون مكوّن من عدة ذرات ← النوعان معًا.', 'Metal plus non-metal is ionic; a polyatomic ion means both.', '金属加非金属为离子键，含原子团则两种都有。'], { last: 1 });
  C('c-mole', 'gas', ['معادلة الغاز المثالي', 'The ideal gas equation', '理想气体状态方程'], 'pV=nRT', /pV ?= ?nRT|理想气体状态方程/i,
    ['ضغط وحجم ودرجة حرارة لغاز ليس في الظروف القياسية.', 'Pressure, volume and temperature of a gas not at STP.', '非标准状况下给出压强、体积和温度。'],
    ['استعمال درجة الحرارة المئوية بدل المطلقة.', 'Using Celsius instead of kelvin.', '用摄氏温度代替热力学温度。'],
    ['حوّل إلى كلفن أولًا ثم اختصر المقادير الثابتة.', 'Convert to kelvin first, then cancel what is constant.', '先化为开尔文，再约去不变量。'], { k: ['gas'], pre: ['c-mole.avogadro'] });
  C('c-mole', 'mixture', ['حسابات المخاليط وفرق الكتلة', 'Mixtures and mass difference', '混合物与差量法'], '\\ce{CuO + CO -> Cu + CO2}', /mixture|remaining|mass fraction|excess|混合物|剩余|差量/i,
    ['كتلة قبل التفاعل وبعده، أو مادة زائدة.', 'A mass before and after, or a reagent in excess.', '反应前后质量不同，或某反应物过量。'],
    ['استخدام كتلة المخلوط كأنها كتلة مادة واحدة.', 'Using the mixture’s mass as if it were one substance.', '把混合物质量当成一种物质的质量。'],
    ['الفرق في الكتلة هو ما خرج (مثل O)؛ احسب منه المولات.', 'The mass difference is what left (such as O); get moles from it.', '质量差就是失去的部分（如 O），由它求物质的量。'], { pre: ['c-mole.stoich'] });
  C('c-mole', 'avogadro', ['المول وعدد أفوجادرو وعدد الذرات', 'The mole and Avogadro’s constant', '物质的量与阿伏加德罗常数'], ['n=\\frac{m}{M}=\\frac{N}{N_A}', 'V=n\\times 22.4\\,L\\ (STP)'], /most atoms|number of atoms|Avogadro|how many (?:atoms|molecules|moles)|molar mass|N_A|原子数|阿伏加德罗|摩尔质量/i,
    ['أي عينة فيها ذرات أكثر، أو تحويل بين كتلة ومول.', 'Which sample has more atoms, or converting mass and moles.', '比较原子数，或质量与物质的量换算。'],
    ['مقارنة الجزيئات عند السؤال عن الذرات.', 'Comparing molecules when atoms are asked.', '问原子数却比较了分子数。'],
    ['مولات × عدد الذرات في الصيغة، ثم قارن.', 'Moles times atoms per formula, then compare.', '物质的量乘以每个分子的原子数再比较。']);
  C('c-mole', 'stoich', ['الحساب من المعادلة', 'Stoichiometry', '化学方程式的计算'], '\\frac{n_A}{a}=\\frac{n_B}{b}', null,
    ['معادلة موزونة وكتلة أو حجم أحد المواد.', 'A balanced equation and the mass or volume of one substance.', '已配平方程式和某物质的质量或体积。'],
    ['استخدام نسبة الكتل بدل نسبة المولات.', 'Using mass ratios instead of mole ratios.', '用质量比代替物质的量之比。'],
    ['كتلة ← مول ← نسبة المعاملات ← كتلة أو حجم.', 'Mass to moles, use the coefficients, then back to mass or volume.', '质量→物质的量→系数比→质量或体积。'], { last: 1, pre: ['c-mole.avogadro'] });
  C('c-atom', 'config', ['التوزيع الإلكتروني', 'Electron configuration', '核外电子排布'], '1s^22s^22p^63s^23p^64s^1', /configuration|structure diagram|shell|排布|结构示意/i,
    ['ترتيب الإلكترونات أو رسم المستويات.', 'The arrangement of electrons or a shell diagram.', '电子排布式或原子结构示意图。'],
    ['نسيان إضافة أو إزالة إلكترونات عند الأيون.', 'Forgetting to add or remove electrons for an ion.', '写离子时忘记加减电子。'],
    ['عدّ الإلكترونات بعد الشحنة أولًا ثم وزّعها.', 'Count electrons after the charge, then fill.', '先按电荷算电子总数，再排布。']);
  C('c-atom', 'particles', ['البروتونات والنيوترونات والنظائر', 'Protons, neutrons and isotopes', '质子、中子与同位素'], 'A=Z+N', null,
    ['عدد كتلي وعدد ذري، أو نظيران.', 'A mass number and atomic number, or two isotopes.', '质量数与质子数，或同位素。'],
    ['جعل عدد إلكترونات الأيون السالب أقل من البروتونات.', 'Giving a negative ion fewer electrons than protons.', '以为阴离子电子数少于质子数。'],
    ['أيون سالب: البروتونات = الإلكترونات − الشحنة.', 'Negative ion: protons = electrons − charge.', '阴离子：质子数等于电子数减电荷数。'], { last: 1 });
  C('c-electro', 'cell', ['الخلايا الجلفانية والتحليل الكهربائي', 'Galvanic cells and electrolysis', '原电池与电解池'], ['\\text{negative pole: oxidation}', '\\ce{2H2O -> 2H2 + O2}'], null,
    ['قطبان وسلك ومحلول، أو بطارية تشحن.', 'Two electrodes, a wire and a solution, or a battery being charged.', '两个电极、导线和溶液，或充电电池。'],
    ['عكس القطبين بين الخلية والتحليل.', 'Swapping the poles between a cell and electrolysis.', '混淆原电池与电解池的电极。'],
    ['في الخلية: الفلز الأنشط هو السالب ويتأكسد.', 'In a cell, the more reactive metal is negative and is oxidised.', '原电池中较活泼金属为负极，被氧化。'], { last: 1, pre: ['c-redox.agent'] });
  C('c-thermo', 'heat', ['حرارة التفاعل', 'Heat of reaction', '反应热'], '\\Delta H=E_{\\text{broken}}-E_{\\text{formed}}', null,
    ['تفاعل ماص أو طارد، أو قيمة ‎ΔH.', 'An endothermic or exothermic reaction, or a ΔH value.', '吸热、放热反应或 ΔH 的计算。'],
    ['إشارة ‎ΔH: السالبة تعني طاردًا.', 'The sign of ΔH: negative means exothermic.', 'ΔH 的符号：负为放热。'],
    ['كسر الروابط يمتص، وتكوينها يعطي.', 'Breaking bonds absorbs, forming bonds releases.', '断键吸热，成键放热。'], { last: 1 });
  /* experiments and applications (official syllabus module 4) */
  C('c-lab', 'safety', ['الأمان في المختبر', 'Laboratory safety', '实验安全'], '\\text{acid}\\to\\text{water}', /safety|dilute concentrated|安全|稀释/i,
    ['عبارات عن سلوك صحيح أو خاطئ في المختبر.', 'Statements about right or wrong behaviour in the laboratory.', '判断实验操作是否正确安全。'],
    ['صب الماء في الحمض المركز.', 'Pouring water into concentrated acid.', '把水倒入浓酸。'],
    ['ابحث عن الخيار الذي يعرّض شخصًا للخطر.', 'Look for the option that puts someone in danger.', '找出会造成危险的选项。'], { k: ['l-safe'] });
  C('c-lab', 'gas', ['تحضير الغازات والتعرف عليها', 'Preparing and identifying gases', '气体的制备与检验'], ['\\ce{2H2O2 -> 2H2O + O2}', '\\ce{CaCO3 + 2HCl -> CaCl2 + H2O + CO2}'], /identified|usually made|检验|制取/i,
    ['اسم غاز مع مواد أو مع اختبار.', 'The name of a gas with reagents or a test.', '给出气体与药品或检验方法。'],
    ['الخلط بين اختبار الأكسجين واختبار الهيدروجين.', 'Mixing up the tests for oxygen and hydrogen.', '混淆氧气与氢气的检验。'],
    ['اربط كل غاز بتغير واحد مميز.', 'Link each gas to one clear change.', '每种气体记住一个特征现象。'], { k: ['l-gas'], pre: ['c-nonmetal.collect'] });
  C('c-lab', 'industry', ['عمليات صناعية', 'Industrial processes', '化工生产'], '\\ce{N2 + 3H2 <=> 2NH3}', /industr|工业|合成氨/i,
    ['سؤال عن تصنيع مادة أو شروط الضغط والحرارة.', 'A question about manufacturing or its pressure and temperature.', '询问工业生产原理或条件。'],
    ['الظن أن العامل الحفاز يزيد كمية الناتج عند الاتزان.', 'Thinking a catalyst gives more product at equilibrium.', '以为催化剂能提高平衡产量。'],
    ['قارن عدد مولات الغاز في الطرفين لمعرفة أثر الضغط.', 'Compare moles of gas on the two sides to see the effect of pressure.', '比较两边气体分子数判断压强影响。'], { k: ['l-ind'], pre: ['c-rate.shift'] });
  C('c-lab', 'separate', ['الفصل والتنقية', 'Separation and purification', '分离与提纯'], '\\text{difference in property}\\to\\text{method}', null,
    ['خليط ومطلوب طريقة فصله.', 'A mixture and the method to separate it.', '给出混合物，选择分离方法。'],
    ['استعمال الترشيح لمادة مذابة.', 'Filtering a dissolved substance.', '用过滤分离已溶解的物质。'],
    ['حدّد الفرق بين المادتين أولًا.', 'Find the difference between the two first.', '先找两者性质差异。'], { k: ['l-sep'], pre: ['c-matter.pure'], last: 1 });
};
