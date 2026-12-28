'use strict';
/* Mathematics concepts. C(lesson, key, [name ar,en,zh], laws, match, recognise, mistake, fast, extra)
   match: tested on the question's English + Chinese text and options; k: section keys already given to a question.
   The first concept of a lesson that matches wins; the one marked last:1 takes the rest. */
module.exports = C => {
  /* sets & logic */
  C('m-sets', 'suff', ['الشرط الكافي والشرط اللازم', 'Sufficient and necessary conditions', '充分条件与必要条件'], 'P\\subseteq Q\\Rightarrow p\\text{ sufficient for }q', /necessary|sufficient|充分|必要|充要/i,
    ['عبارتان وسؤال عن علاقة إحداهما بالأخرى: كافٍ، لازم، أو كلاهما.', 'Two statements, and you are asked whether one is sufficient or necessary for the other.', '给出两个命题，问其中一个是另一个的什么条件。'],
    ['عكس الاتجاه: المجموعة الأصغر هي الشرط الكافي، لا الأكبر.', 'Reversing the direction: the smaller set is the sufficient condition, not the larger one.', '方向弄反：小范围是充分条件，不是大范围。'],
    ['حوّل العبارتين إلى مجموعتين وارسمهما على خط الأعداد: الأصغر يقتضي الأكبر.', 'Turn both statements into sets on a number line: the smaller implies the larger.', '把两个命题化为数轴上的集合：小推大。'], { k: ['s-logic'], pre: ['m-sets.interval'] });
  C('m-sets', 'subset', ['عدد المجموعات الجزئية والاحتواء', 'Counting subsets and inclusion', '子集个数与包含关系'], ['2^n', '2^n-1\\text{ (proper)}'], /subset|子集|n\(A|card/i,
    ['يُسأل عن عدد المجموعات الجزئية أو عن قيمة وسيط تجعل مجموعة جزءًا من أخرى.', 'You are asked how many subsets there are, or for a parameter that makes one set lie inside another.', '求子集的个数，或求使一个集合包含于另一个集合的参数。'],
    ['نسيان المجموعة الخالية، أو عدم استبعاد المجموعة نفسها عند طلب الجزئية الفعلية.', 'Forgetting the empty set, or not removing the set itself when “proper” subsets are asked.', '忘记空集，或求真子集时没有减去集合本身。'],
    ['عدّ العناصر أولًا ثم احسب ٢ أس العدد؛ واطرح ١ للفعلية.', 'Count the elements, then use 2 to that power; subtract 1 for proper subsets.', '先数元素个数 n，再算 2 的 n 次方；真子集减 1。'], { k: ['s-subsets'] });
  C('m-sets', 'numset', ['مجموعات الأعداد والانتماء', 'Number sets and membership', '数集与元素关系'], '\\mathbb{N}\\subset\\mathbb{Z}\\subset\\mathbb{Q}\\subset\\mathbb{R}', /mathbb\{[NZQ]\}|\\in |belongs|representation|which (?:statement|relation) is (?:true|correct)|which is true|∈/i,
    ['رموز مثل ∈ و⊆ أو أسماء مجموعات الأعداد ط، ص، ن، ح.', 'Symbols such as ∈ and ⊆, or the names of the number sets N, Z, Q, R.', '出现 ∈、⊆ 等符号或 N、Z、Q、R 等数集名称。'],
    ['الخلط بين «ينتمي» للعنصر و«جزء من» للمجموعة.', 'Mixing up “belongs to” (an element) and “is a subset of” (a set).', '混淆“属于”（元素）和“包含于”（集合）。'],
    ['اسأل: هل الطرف الأيسر عنصر أم مجموعة؟ ثم اختر الرمز.', 'Ask whether the left side is an element or a set, then choose the symbol.', '先判断左边是元素还是集合，再选符号。'], { k: ['s-intset'] });
  C('m-sets', 'interval', ['التقاطع والاتحاد على خط الأعداد', 'Intersection and union of intervals', '区间的交集与并集'], ['A\\cap B', 'A\\cup B', '\\complement_{\\mathbb{R}}A'], /\\mid|\{x ?\||\|x|\([^)]*,[^)]*\]|\[[^\]]*,|<|\\le|\\ge/,
    ['المجموعات مكتوبة بمتباينات أو فترات لا بعناصر معدودة.', 'The sets are written as inequalities or intervals, not as lists of elements.', '集合用不等式或区间表示，而不是列举元素。'],
    ['إهمال نوع القوس: طرف مغلق في مجموعة ومفتوح في الأخرى يصبح مفتوحًا في التقاطع.', 'Ignoring the brackets: closed in one set and open in the other is open in the intersection.', '忽略端点开闭：一开一闭时交集取开。'],
    ['ارسم المجموعتين على خط واحد: التقاطع ما غُطّي مرتين، والاتحاد كل المغطّى.', 'Draw both on one line: the intersection is covered twice, the union is everything covered.', '画在同一数轴上：重叠部分是交集，全部覆盖是并集。'], { k: ['s-interval'], pre: ['m-ineq.linear'] });
  C('m-sets', 'finite', ['العمليات على المجموعات المنتهية', 'Operations on finite sets', '有限集合的运算'], ['A\\cap B', 'A\\cup B', '\\complement_UA'], null,
    ['عناصر المجموعات مكتوبة داخل أقواس ومفصولة بفواصل.', 'The elements are listed inside braces, separated by commas.', '集合的元素逐个列在大括号中。'],
    ['تكرار العنصر المشترك في الاتحاد، أو الخلط بين الاتحاد والتقاطع.', 'Repeating the shared element in the union, or mixing up union and intersection.', '并集中重复写公共元素，或混淆并集与交集。'],
    ['ضع علامة على العناصر المشتركة: هي التقاطع، والباقي يكمل الاتحاد.', 'Mark the shared elements: they are the intersection, and the rest complete the union.', '标出公共元素即为交集，再补上其余元素得并集。'], { k: ['s-basic'], last: 1 });
  /* inequalities */
  C('m-ineq', 'rational', ['المتباينات الكسرية', 'Rational inequalities', '分式不等式'], '\\frac{f(x)}{g(x)}\\le 0\\iff f(x)g(x)\\le 0,\\ g(x)\\ne 0', /\\frac\{[^{}]*x[^{}]*\}\{[^{}]*x[^{}]*\}|\\frac\{[^{}]*\}\{x[^{}]*\}.*(\\l|\\g|<|>)/,
    ['المجهول في المقام، والمطلوب مجموعة حل.', 'The unknown is in the denominator and a solution set is asked.', '未知数在分母中，要求解集。'],
    ['الضرب في المقام دون معرفة إشارته، أو ضمّ جذر المقام إلى الحل.', 'Multiplying by the denominator without knowing its sign, or including the denominator’s root.', '不知分母正负就去分母，或把分母的零点取进解集。'],
    ['انقل كل شيء إلى طرف، ثم جدول الإشارات بين جذري البسط والمقام؛ جذر المقام مستبعد دائمًا.', 'Move everything to one side and use a sign chart between the two roots; the denominator’s root is always excluded.', '移项通分后用数轴标根，分母的零点永远不取。'], { k: ['s-rat'], pre: ['m-ineq.quad'] });
  C('m-ineq', 'abs', ['متباينات القيمة المطلقة', 'Absolute-value inequalities', '绝对值不等式'], ['|x|<a\\iff -a<x<a', '|x|>a\\iff x<-a\\text{ or }x>a'], /\||\\left\||绝对值|absolute/i,
    ['وجود عمودي القيمة المطلقة مع علامة أكبر أو أصغر.', 'Absolute-value bars together with < or >.', '绝对值符号与大于或小于号同时出现。'],
    ['كتابة حل «أكبر من» كفترة واحدة بدل فترتين منفصلتين.', 'Writing the “greater than” solution as one interval instead of two.', '把“大于”的解写成一个区间，而应是两段。'],
    ['أصغر من ← بين القيمتين، أكبر من ← خارجهما.', '“Less than” means between; “greater than” means outside.', '小于取中间，大于取两边。'], { k: ['s-abs'] });
  C('m-ineq', 'amgm', ['متباينة الوسطين وأصغر قيمة', 'AM–GM and extreme values', '基本不等式求最值'], 'a+b\\ge 2\\sqrt{ab}\\ (a,b>0)', /minimum|maximum|least value|greatest value|最小值|最大值|range of/i,
    ['عددان موجبان حاصل ضربهما أو جمعهما ثابت، والمطلوب أصغر أو أكبر قيمة.', 'Two positive quantities with a fixed product or sum, and a smallest or largest value is asked.', '两个正数的积或和为定值，求最值。'],
    ['تطبيقها على أعداد سالبة أو دون التحقق من شرط المساواة.', 'Using it for negative numbers, or without checking when equality holds.', '用于负数，或没有检验等号成立条件。'],
    ['إن كان حاصل الضرب ثابتًا فأصغر مجموع يساوي ضعف جذره.', 'If the product is fixed, the least sum is twice its square root.', '积为定值时，和的最小值是它平方根的两倍。'], { k: ['s-amgm'] });
  C('m-ineq', 'param', ['إيجاد الوسيط من مجموعة الحل', 'Finding a parameter from the solution set', '由解集求参数'], 'x_1+x_2=-\\frac{b}{a},\\ x_1x_2=\\frac{c}{a}', /find (?:the (?:value|range) of )?\$?[abmk]\$?|求 ?\$?[abmk]|for all|always holds|恒成立/i,
    ['مجموعة الحل معطاة، والمجهول معامل في المتباينة.', 'The solution set is given and the unknown is a coefficient.', '已知解集，求不等式中的系数。'],
    ['نسيان أن انعكاس اتجاه الحل يحدّد إشارة المعامل الأول.', 'Forgetting that the direction of the solution fixes the sign of the leading coefficient.', '忘记解集的方向决定首项系数的正负。'],
    ['طرفا الحل هما جذرا المعادلة: استخدم مجموع الجذرين وحاصل ضربهما.', 'The endpoints are the roots: use their sum and product.', '解集端点就是方程的根，用韦达定理。'], { k: ['s-rev', 's-always'], pre: ['m-ineq.quad'] });
  C('m-ineq', 'property', ['خواص المتباينات', 'Properties of inequalities', '不等式的性质'], 'a>b,\\ c<0\\Rightarrow ac<bc', /always true|must hold|which (?:inequality )?is (?:correct|true)|一定成立|成立的是|correct\?/i,
    ['علاقة عامة بين حرفين مثل a>b والسؤال: أيّها صحيح دائمًا؟', 'A general relation such as a>b, and the question “which is always true?”.', '给出 a>b 这类一般关系，问哪个一定成立。'],
    ['الضرب في عدد مجهول الإشارة دون قلب المتباينة.', 'Multiplying by a number of unknown sign without flipping the inequality.', '乘以正负未知的数时没有考虑变号。'],
    ['جرّب عددًا سالبًا وصفرًا: مثال واحد معاكس يكفي لاستبعاد الخيار.', 'Try a negative number and zero: one counter-example rules an option out.', '代入负数和零，一个反例即可排除选项。'], {});
  C('m-ineq', 'quad', ['المتباينات التربيعية', 'Quadratic inequalities', '一元二次不等式'], '(x-x_1)(x-x_2)<0\\iff x_1<x<x_2', /x\^2|\)\(|\^\{2\}/,
    ['حدّ من الدرجة الثانية مع علامة أكبر أو أصغر من صفر.', 'A second-degree expression compared with zero.', '二次式与零比较大小。'],
    ['حلّها كمعادلة وكتابة الجذرين فقط، أو عكس «بين» و«خارج».', 'Solving it as an equation and giving only the roots, or swapping “between” and “outside”.', '当成方程只写两根，或把“中间”与“两边”弄反。'],
    ['حلّل وأوجد الجذرين: أصغر من صفر ← بينهما، أكبر من صفر ← خارجهما (عند معامل موجب).', 'Factorise: less than zero is between the roots, greater than zero is outside (positive leading coefficient).', '因式分解求两根：小于零取中间，大于零取两边（首项为正）。'], { k: ['s-quad'] });
  C('m-ineq', 'linear', ['المتباينات الخطية وأنظمتها', 'Linear inequalities and systems', '一次不等式（组）'], 'ax>b\\Rightarrow x>\\frac{b}{a}\\ (a>0)', null,
    ['المجهول من الدرجة الأولى، وقد توجد متباينتان معًا.', 'The unknown is to the first power, sometimes with two inequalities together.', '未知数为一次，可能有两个不等式联立。'],
    ['عدم قلب العلامة عند القسمة على عدد سالب.', 'Not flipping the sign when dividing by a negative number.', '除以负数时没有改变不等号方向。'],
    ['اعزل المجهول، ثم خذ الجزء المشترك من الحلول على خط الأعداد.', 'Isolate the unknown, then take the common part on a number line.', '解出未知数后在数轴上取公共部分。'], { k: ['s-lin'], last: 1 });
  /* functions */
  C('m-func', 'domain', ['مجال الدالة', 'Domain of a function', '函数的定义域'], ['\\sqrt{u}:u\\ge 0', '\\frac{1}{u}:u\\ne 0', '\\log u:u>0'], /^(?!.*(?:whole domain|Over its domain)).*(?:domain|定义域|defined)/i,
    ['كلمة «مجال» مع جذر أو كسر أو لوغاريتم.', 'The word “domain” together with a root, a fraction or a logarithm.', '出现“定义域”，且含根号、分式或对数。'],
    ['أخذ شرط واحد ونسيان الآخر، كأن يُشترط الجذر ويُنسى المقام.', 'Using one condition and forgetting the other, such as the root but not the denominator.', '只考虑一个条件而漏掉另一个，如只看根号不看分母。'],
    ['اكتب شرط كل جزء ثم خذ تقاطعها.', 'Write a condition for each part, then intersect them.', '逐项写出条件再取交集。'], { k: ['s-dom'], pre: ['m-ineq.linear', 'm-sets.interval'] });
  C('m-func', 'inverse', ['الدالة العكسية', 'Inverse functions', '反函数'], 'y=f(x)\\iff x=f^{-1}(y)', /inverse|反函数/i,
    ['يُطلب عكس دالة أو قيمة عندها.', 'The inverse function, or a value of it, is asked.', '求反函数或反函数的值。'],
    ['الخلط بين الدالة العكسية ومقلوب الدالة.', 'Confusing the inverse function with the reciprocal.', '把反函数当成倒数。'],
    ['بدّل x وy ثم حلّ لإيجاد y، وانقل المدى ليصبح مجالًا.', 'Swap x and y, solve for y, and turn the range into the new domain.', '交换 x、y 后解出 y，原值域变为定义域。'], { k: ['s-inv'] });
  C('m-func', 'parity', ['الدوال الزوجية والفردية', 'Even and odd functions', '函数的奇偶性'], ['f(-x)=f(x)', 'f(-x)=-f(x)'], /\bodd\b|\beven\b|parity|classify|奇函数|偶函数|奇偶|f\(-/i,
    ['كلمة زوجية أو فردية، أو قيمة معلومة عند عدد ويُسأل عنها عند سالبه.', 'The word even or odd, or a value known at a number and asked at its negative.', '出现奇函数、偶函数，或已知 f(a) 求 f(-a)。'],
    ['الحكم من شكل الصيغة دون فحص تماثل المجال.', 'Judging from the formula without checking that the domain is symmetric.', '只看解析式而不检验定义域是否对称。'],
    ['عوّض بـ −x: لم تتغير ← زوجية، انقلبت الإشارة ← فردية.', 'Substitute −x: unchanged is even, sign flipped is odd.', '代入 −x：不变为偶，变号为奇。'], { k: ['s-parity'] });
  C('m-func', 'same', ['تساوي دالتين', 'Identical functions', '相同函数的判断'], '\\sqrt{x^2}=|x|', /same as|identical|which pair|equals? \$y|which function equals|相同|同一函数/i,
    ['يُسأل أي زوج من الدوال هو الدالة نفسها.', 'You are asked which pair is the same function.', '判断哪一组是同一个函数。'],
    ['الاكتفاء بتشابه الصيغة بعد الاختصار وإهمال اختلاف المجال.', 'Relying on the simplified formula and ignoring a different domain.', '化简后看似相同就判定相同，忽略定义域不同。'],
    ['قارن المجال أولًا؛ إن اختلف فالدالتان مختلفتان دون حساب.', 'Compare domains first; if they differ, the functions differ.', '先比较定义域，不同则一定不是同一函数。'], { pre: ['m-func.domain'] });
  C('m-func', 'mono', ['تزايد الدالة وتناقصها', 'Increasing and decreasing functions', '函数的单调性'], 'x_1<x_2\\Rightarrow f(x_1)<f(x_2)', /monoton|increasing|decreasing|单调|增函数|减函数|递增|递减/i,
    ['كلمة متزايدة أو متناقصة على فترة.', 'The words increasing or decreasing on an interval.', '出现某区间上递增或递减。'],
    ['وصف الدالة بأنها متزايدة على كل المجال وهي متزايدة على جزء منه.', 'Calling a function increasing everywhere when it is increasing only on part of its domain.', '把某一段的单调性说成整个定义域上的单调性。'],
    ['تخيّل الرسم من اليسار إلى اليمين: صاعد ← متزايدة، هابط ← متناقصة.', 'Picture the graph left to right: rising is increasing, falling is decreasing.', '从左往右看图像：上升为增，下降为减。'], {});
  C('m-func', 'quadf', ['الدالة التربيعية ورأس القطع', 'Quadratic functions and the vertex', '二次函数与顶点'], 'x=-\\frac{b}{2a}', /x\^2.*(?:vertex|statement|correct|minimum|maximum|range|axis|顶点|对称轴|最)|range of|值域/i,
    ['معادلة من الدرجة الثانية ويُسأل عن رأسها أو أكبر أو أصغر قيمة أو المدى.', 'A second-degree function, asked for its vertex, extreme value or range.', '二次函数求顶点、最值或值域。'],
    ['حساب القيم عند الطرفين فقط ونسيان الرأس الواقع داخل الفترة.', 'Checking only the endpoints and forgetting a vertex inside the interval.', '只算端点值，忘记区间内的顶点。'],
    ['أوجد محور التماثل أولًا، ثم انظر هل هو داخل الفترة.', 'Find the axis of symmetry first, then see whether it is inside the interval.', '先求对称轴，再看它是否在区间内。'], { k: ['s-quad'] });
  C('m-func', 'point', ['النقاط والأرباع والتناظر', 'Points, quadrants and symmetry', '点、象限与对称'], ['(x,y)\\to(-x,-y)', '(x,y)\\to(x,-y)'], /quadrant|symmetric|象限|对称/i,
    ['نقطة بإحداثياتها ويُسأل عن ربعها أو صورتها بالتناظر.', 'A point with coordinates, asked for its quadrant or its mirror image.', '给出点的坐标，问所在象限或对称点。'],
    ['تغيير إشارة الإحداثي الخطأ عند التناظر حول محور.', 'Changing the sign of the wrong coordinate when reflecting in an axis.', '关于坐标轴对称时变错了坐标的符号。'],
    ['التناظر حول محور x يغيّر y فقط، وحول الأصل يغيّر الاثنين.', 'Reflecting in the x-axis changes only y; in the origin, both.', '关于 x 轴对称只变 y，关于原点两个都变。'], { k: ['s-sym'] });
  C('m-func', 'eval', ['التعويض والدوال المركبة', 'Substitution and composite functions', '函数求值与复合函数'], 'f(g(x))', null,
    ['قيمة f عند عدد، أو f داخلها عبارة مثل 3x−1.', 'The value of f at a number, or f of an expression such as 3x−1.', '求 f 在某点的值，或 f 的自变量是 3x−1 这样的式子。'],
    ['التعويض بالعدد مكان x بدل مساواته بما داخل القوس.', 'Putting the number in place of x instead of setting it equal to the bracket.', '直接把数代入 x，而不是令括号内的式子等于它。'],
    ['في f(3x−1): اجعل ما داخل القوس يساوي العدد المطلوب ثم أوجد x.', 'In f(3x−1), set the bracket equal to the wanted number, then find x.', '对 f(3x−1)，令括号内等于所求的数，解出 x 再代入。'], { k: ['s-eval'], last: 1 });
  /* exp & log */
  C('m-explog', 'ineq', ['متباينات أسية ولوغاريتمية', 'Exponential and logarithmic inequalities', '指数与对数不等式'], '\\log_ax>\\log_ay\\iff x>y>0\\ (a>1)', /solution set|^solve|解集|解不等式/i,
    ['لوغاريتم أو أس مع علامة أكبر أو أصغر ومجهول.', 'A logarithm or power with an unknown and an inequality sign.', '含未知数的指数或对数与不等号。'],
    ['نسيان أن ما داخل اللوغاريتم موجب، أو عدم قلب العلامة إذا كان الأساس أصغر من ١.', 'Forgetting that the argument must be positive, or not flipping when the base is below 1.', '忘记真数大于零，或底数小于 1 时没有变号。'],
    ['وحّد الأساس، ثم قارن ما داخل اللوغاريتم مع شرط الموجب.', 'Make the bases equal, then compare arguments and add the positivity condition.', '化为同底后比较真数，并加上真数大于零。'], { k: ['s-ineq'], pre: ['m-explog.rules'] });
  C('m-explog', 'compare', ['مقارنة قيم أسية ولوغاريتمية', 'Comparing powers and logarithms', '比较指数与对数的大小'], 'a>1:\\ a^x\\text{ increasing}', /which (?:numerical )?inequality|largest|smallest|compare|比较|大小关系|不等式正确/i,
    ['أعداد بصورة أس أو لوغاريتم والمطلوب ترتيبها.', 'Numbers written as powers or logarithms that must be ordered.', '若干幂或对数，比较大小。'],
    ['مقارنة الأسس وحدها مع أساس أصغر من ١.', 'Comparing exponents alone when the base is less than 1.', '底数小于 1 时只比较指数大小。'],
    ['قارن كل قيمة مع ٠ و١ أولًا؛ غالبًا يكفي ذلك.', 'Compare each value with 0 and 1 first; that is usually enough.', '先与 0 和 1 比较，通常就够了。'], { k: ['s-cmp'] });
  C('m-explog', 'graph', ['خواص الدالتين الأسية واللوغاريتمية', 'Properties and graphs of exponential and log functions', '指数、对数函数的图像与性质'], ['a^0=1', '\\log_a1=0'], /statement|which function|fixed point|increasing|decreasing|always true|passes|图像|性质|过定点|函数/i,
    ['يُسأل عن نقطة ثابتة أو تزايد أو صحة عبارة عن الدالة.', 'A fixed point, monotonicity or a true statement about the function is asked.', '问定点、单调性或关于函数的正确说法。'],
    ['نسيان إزاحة النقطة الثابتة مع إزاحة الرسم.', 'Forgetting to shift the fixed point together with the graph.', '图像平移后忘记把定点一起平移。'],
    ['للنقطة الثابتة: اجعل الأس صفرًا أو ما داخل اللوغاريتم واحدًا.', 'For the fixed point, make the exponent 0 or the argument 1.', '求定点：令指数为 0，或令真数为 1。'], { k: ['s-graph'] });
  C('m-explog', 'rules', ['قوانين اللوغاريتمات والأسس', 'Laws of logarithms and powers', '对数与指数的运算'], ['\\log_aMN=\\log_aM+\\log_aN', '\\log_ab=\\frac{\\lg b}{\\lg a}', '\\log_{a^n}b^m=\\frac{m}{n}\\log_ab'], null,
    ['عملية حسابية فيها لوغاريتمات أو أسس دون مجهول.', 'A calculation with logarithms or powers and no unknown.', '含对数或幂的计算题，没有未知数。'],
    ['جعل لوغاريتم المجموع مجموع لوغاريتمين.', 'Turning the log of a sum into a sum of logs.', '把和的对数误写成对数的和。'],
    ['اكتب كل الأعداد كقوى لأساس واحد ثم اختصر.', 'Write every number as a power of one base, then cancel.', '把所有数写成同一底数的幂再约分。'], { k: ['s-rules'], last: 1 });
  /* trigonometry */
  C('m-trig', 'graph', ['رسوم الدوال المثلثية ودورتها', 'Trig graphs: period, range, intervals', '三角函数的图像与周期'], ['T=\\frac{2\\pi}{|\\omega|}', 'T_{\\tan}=\\frac{\\pi}{|\\omega|}'], /period|interval|increasing|domain of \$y=\\tan|for \$y=\\(?:sin|cos|tan)|statement about \$|which function|maximum|minimum|amplitude|range|周期|单调|值域|最大|图像|定义域/i,
    ['دالة مثلثية ويُسأل عن الدورة أو المدى أو فترات التزايد أو المجال.', 'A trig function, asked for its period, range, intervals or domain.', '三角函数求周期、值域、单调区间或定义域。'],
    ['استخدام ٢π لدورة الظل، أو نسيان معامل x.', 'Using 2π for the period of tangent, or forgetting the coefficient of x.', '正切的周期误用 2π，或忘记 x 的系数。'],
    ['الدورة تعتمد على معامل x وحده: اقسم ٢π عليه (وπ للظل).', 'The period depends only on the coefficient of x: divide 2π by it (π for tangent).', '周期只与 x 的系数有关：2π 除以系数（正切用 π）。'], { k: ['s-graph'] });
  C('m-trig', 'terminal', ['تعريف النسب بنقطة على الضلع النهائي', 'Ratios from a point on the terminal side', '终边上的点与三角函数定义'], ['r=\\sqrt{x^2+y^2}', '\\sin\\alpha=\\frac{y}{r},\\ \\cos\\alpha=\\frac{x}{r}'], /terminal side|P\(|ray from|passes \$?P|终边|through \$\(/i,
    ['زاوية ضلعها النهائي يمر بنقطة معطاة.', 'An angle whose terminal side passes through a given point.', '角的终边经过一个已知点。'],
    ['نسيان الإشارة السالبة للإحداثي، أو جعل r سالبًا.', 'Dropping the coordinate’s negative sign, or making r negative.', '漏掉坐标的负号，或把 r 取成负数。'],
    ['ارسم النقطة لمعرفة الربع، ثم احسب r بفيثاغورس.', 'Plot the point to see the quadrant, then get r from Pythagoras.', '先画点判断象限，再用勾股定理求 r。'], { k: ['s-def'] });
  C('m-trig', 'radian', ['التقدير الدائري والزوايا المتكافئة', 'Radians and coterminal angles', '弧度制与终边相同的角'], ['180^\\circ=\\pi', 'l=|\\alpha|r', '\\alpha+360^\\circ k'], /radian|coterminal|same terminal|convert|\barc\b|sector|which quadrant|弧度|弧长|扇形|终边相同|第几象限/i,
    ['تحويل بين الدرجات والراديان، أو سؤال عن ربع الزاوية أو طول القوس.', 'Converting degrees and radians, or asking for the quadrant or an arc length.', '角度与弧度互化，或问角所在象限、弧长。'],
    ['استخدام الدرجات في قانون طول القوس.', 'Using degrees in the arc-length formula.', '在弧长公式里直接用角度。'],
    ['اطرح أو أضف ٣٦٠° حتى تقع الزاوية بين ٠ و٣٦٠°.', 'Add or subtract 360° until the angle lies between 0 and 360°.', '加减 360° 化到 0 到 360° 之间。'], { k: ['s-rad'] });
  C('m-trig', 'given', ['من نسبة واحدة إلى بقية النسب', 'From one ratio to the others', '同角三角函数关系'], ['\\sin^2\\alpha+\\cos^2\\alpha=1', '\\tan\\alpha=\\frac{\\sin\\alpha}{\\cos\\alpha}'], /\\(?:sin|cos|tan)\^?2? ?\\alpha ?=|\\alpha\+|=\\frac.*find|若.*求|已知/i,
    ['نسبة واحدة معلومة مع الربع، والمطلوب نسبة أخرى أو تبسيط عبارة.', 'One ratio and the quadrant are given; another ratio or a simplified expression is asked.', '已知一个三角函数值和象限，求其他值或化简。'],
    ['اختيار الإشارة الموجبة دائمًا بعد الجذر دون النظر إلى الربع.', 'Always taking the positive root without checking the quadrant.', '开方后总取正号，没有看象限。'],
    ['إن كان الظل معلومًا والعبارة متجانسة فاقسم البسط والمقام على جيب التمام.', 'If the tangent is known and the expression is homogeneous, divide top and bottom by cosine.', '已知正切且式子齐次时，分子分母同除以余弦。'], { k: ['s-given'], pre: ['m-trig.terminal'] });
  C('m-trig', 'special', ['القيم الخاصة وقوانين الاختزال', 'Special values and reduction rules', '特殊角与诱导公式'], ['\\sin(\\pi-\\alpha)=\\sin\\alpha', '\\cos(\\frac{\\pi}{2}-\\alpha)=\\sin\\alpha'], null,
    ['زاوية مشهورة، أو زاوية تزيد على ٩٠° تُردّ إلى زاوية حادة.', 'A standard angle, or an angle beyond 90° to be reduced to an acute one.', '特殊角，或需化为锐角的角。'],
    ['قلب النسبة مع ١٨٠°، والصحيح أنها تنقلب مع ٩٠° و٢٧٠° فقط.', 'Swapping sine and cosine with 180°; they swap only with 90° and 270°.', '遇 180° 也变名，其实只有 90° 和 270° 才变名。'],
    ['«الفردي يبدّل والزوجي يبقي، والإشارة من الربع».', 'Odd multiples of 90° swap the function, even ones keep it; the sign comes from the quadrant.', '奇变偶不变，符号看象限。'], { k: ['s-val'], last: 1 });
  C('m-trigid', 'triangle', ['قانون الجيب وقانون جيب التمام', 'Sine law and cosine law', '正弦定理与余弦定理'], ['\\frac{a}{\\sin A}=\\frac{b}{\\sin B}=2R', 'a^2=b^2+c^2-2bc\\cos A'], /triangle|\bABC\b|BC=|side|三角形|\\sin A/i,
    ['مثلث فيه أضلاع وزوايا معلومة، والمطلوب ضلع أو زاوية أو مساحة.', 'A triangle with some known sides and angles, asked for a side, an angle or the area.', '三角形中已知部分边角，求边、角或面积。'],
    ['استخدام قانون الجيب مع ضلعين والزاوية المحصورة بينهما.', 'Using the sine law with two sides and the angle between them.', '已知两边及夹角时误用正弦定理。'],
    ['ضلعان وزاوية محصورة أو ثلاثة أضلاع ← جيب التمام؛ ضلع والزاوية المقابلة ← الجيب.', 'Two sides with the included angle, or three sides: cosine law. A side with its opposite angle: sine law.', '两边夹角或三边用余弦定理；有边及其对角用正弦定理。'], { k: ['s-laws'], pre: ['m-trig.special'] });
  C('m-trigid', 'aux', ['الزاوية المساعدة', 'The auxiliary angle', '辅助角公式'], 'a\\sin x+b\\cos x=\\sqrt{a^2+b^2}\\sin(x+\\varphi)', /(?:maximum|minimum|range|最大|最小|值域|period|周期)/i,
    ['مجموع جيب وجيب تمام للزاوية نفسها ويُطلب أكبر قيمة أو الدورة.', 'A sum of sine and cosine of the same angle, asked for its maximum or period.', '同角的正弦与余弦之和，求最值或周期。'],
    ['جمع أكبر قيمة لكل حد على حدة.', 'Adding the separate maximum of each term.', '把两项各自的最大值直接相加。'],
    ['أكبر قيمة هي جذر مجموع مربعي المعاملين مباشرة.', 'The maximum is the square root of the sum of the squared coefficients.', '最大值就是两系数平方和的算术平方根。'], { k: ['s-aux'] });
  C('m-trigid', 'double', ['ضعف الزاوية ونصفها', 'Double and half angles', '二倍角与半角公式'], ['\\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha', '\\cos 2\\alpha=1-2\\sin^2\\alpha=2\\cos^2\\alpha-1'], /2 ?\\alpha|2A|2x|\\alpha\}\{2\}|\\frac\{\\alpha|倍角|半角|\\sin.*\\cos/i,
    ['المعطى نسبة للزاوية والمطلوب نسبة ضعفها أو نصفها.', 'A ratio of the angle is given and a ratio of its double or half is asked.', '已知角的三角函数值，求二倍角或半角的值。'],
    ['مضاعفة النسبة نفسها، كأن يُحسب جيب الضعف ضعف الجيب.', 'Doubling the ratio itself, as if sin 2α were 2 sin α.', '直接把函数值乘以 2，如把 sin2α 当成 2sinα。'],
    ['إن كان المعلوم جيبًا والمطلوب جيب تمام الضعف فاستخدم ١−٢جا² دون إيجاد جيب التمام.', 'If sine is known and cos 2α is asked, use 1−2 sin² directly.', '已知正弦求 cos2α，直接用 1−2sin²α。'], { k: ['s-dbl'], pre: ['m-trig.given'] });
  C('m-trigid', 'sum', ['مجموع الزاويتين والفرق بينهما', 'Sum and difference formulas', '两角和与差公式'], ['\\sin(\\alpha\\pm\\beta)=\\sin\\alpha\\cos\\beta\\pm\\cos\\alpha\\sin\\beta', '\\cos(\\alpha\\pm\\beta)=\\cos\\alpha\\cos\\beta\\mp\\sin\\alpha\\sin\\beta'], null,
    ['زاوية مثل ٧٥° أو ١٥°، أو أربعة حدود جيب وجيب تمام مضروبة.', 'An angle such as 75° or 15°, or products of sines and cosines of two angles.', '出现 75°、15° 等角，或两角正余弦乘积之和。'],
    ['نسيان أن إشارة جيب التمام تنعكس.', 'Forgetting that the sign flips in the cosine formula.', '忘记余弦公式中符号相反。'],
    ['فكّك الزاوية إلى مجموع أو فرق زوايا خاصة: ٧٥=٤٥+٣٠.', 'Split the angle into special ones: 75 = 45 + 30.', '把角拆成特殊角的和差：75=45+30。'], { k: ['s-sum'], pre: ['m-trig.special'], last: 1 });
  /* sequences */
  C('m-seq', 'sn', ['من مجموع الحدود إلى الحد العام', 'From the sum Sₙ to the term aₙ', '由前 n 项和求通项'], 'a_n=S_n-S_{n-1}\\ (n\\ge 2),\\ a_1=S_1', /S_n ?=|S_\{?n\}?=|2S_n|(?<![a-z])b_n|sum of the first \$n\$ terms|前 ?\$?n\$? ?项和.*通项/i,
    ['صيغة Sₙ معطاة والمطلوب الحد العام، أو مجموع حدود من صيغة.', 'A formula for Sₙ is given and the general term is asked, or a sum from a formula.', '已知 Sₙ 的式子求通项，或由通项求和。'],
    ['عدم التحقق من الحد الأول منفصلًا.', 'Not checking the first term separately.', '没有单独检验首项。'],
    ['اطرح مجموعين متتاليين ثم تأكد من الحد الأول.', 'Subtract two consecutive sums, then check the first term.', '相邻两和相减，再验证首项。'], { k: ['s-sn'] });
  C('m-seq', 'rec', ['المتتابعات المعرّفة بعلاقة تكرار', 'Recursive sequences', '递推数列'], 'a_{n+1}=pa_n+q', /a_\{n[+-]1\}|a_\{n-2\}|\\frac\{1\}\{a_/,
    ['كل حد معرّف بالحد الذي قبله.', 'Each term is defined from the one before it.', '每一项由前一项给出。'],
    ['التعويض بترتيب n بدل قيمة الحد السابق.', 'Substituting the index n instead of the previous term.', '把序号 n 当成前一项的值代入。'],
    ['إن كان المطلوب حدًا صغيرًا فاحسب الحدود واحدًا واحدًا؛ وإن وُجدت مقلوبات فخذ المقلوب.', 'For a small index, just compute term by term; if reciprocals appear, take reciprocals.', '求前几项就逐项计算；出现倒数形式就取倒数。'], { k: ['s-rec'] });
  C('m-seq', 'mean', ['الوسط الحسابي والهندسي وخاصية الأدلة', 'Means and the index property', '等差、等比中项与下标性质'], ['m+n=p+q\\Rightarrow a_m+a_n=a_p+a_q', 'G^2=ab'], /mean|middle|a_\d+ ?\+ ?a_\{?\d|a,b,c|form a (?:geometric|arithmetic)|中项|a_\{?\d+\}?\+a|a_\{?\d+\}?a_/i,
    ['مجموع أو حاصل ضرب حدود مختلفة الأدلة، أو كلمة «وسط».', 'A sum or product of terms with different indices, or the word “mean”.', '不同下标项的和或积，或出现“中项”。'],
    ['نسيان أن للوسط الهندسي قيمتين موجبة وسالبة.', 'Forgetting that the geometric mean has two values, positive and negative.', '忘记等比中项有正负两个值。'],
    ['إذا تساوى مجموع الدليلين تساوى مجموع الحدين، فلا داعي لإيجاد a₁ وd.', 'Equal index sums give equal term sums, so there is no need for a₁ and d.', '下标和相等则项的和相等，不必求首项和公差。'], { k: ['s-prop'] });
  C('m-seq', 'pattern', ['استنتاج الحد العام ونوع المتتابعة', 'General term from a pattern', '观察规律写通项'], '(-1)^{n+1}', /general term|formula for|classify|which sequence|how many are|statement|通项公式|\\dots\$,? ?(?:then )?\$?a_n|数列.*是/i,
    ['حدود مكتوبة بالأرقام ويُطلب قانونها أو نوعها.', 'Terms are written out and their rule or type is asked.', '列出若干项，求通项或判断类型。'],
    ['خطأ في إشارة الحد الأول عند تناوب الإشارات.', 'Getting the first sign wrong when signs alternate.', '正负交替时首项符号弄错。'],
    ['جرّب n=1 ثم n=2 في الخيارات؛ غالبًا يبقى خيار واحد.', 'Test n=1 and n=2 in the options; usually only one survives.', '把 n=1、n=2 代入选项检验，通常只剩一个。'], { k: ['s-pat'] });
  C('m-seq', 'geo', ['المتتابعة الهندسية', 'Geometric sequences', '等比数列'], ['a_n=a_1q^{n-1}', 'S_n=\\frac{a_1(1-q^n)}{1-q}'], /geometric|等比|ratio|公比|doubl|S_[46]/i,
    ['النسبة بين كل حدين متتاليين ثابتة.', 'The ratio of consecutive terms is constant.', '相邻两项的比值不变。'],
    ['استخدام qⁿ بدل qⁿ⁻¹ في الحد العام.', 'Using qⁿ instead of qⁿ⁻¹ in the general term.', '通项公式中把 n−1 次方写成 n 次方。'],
    ['اقسم حدًا على حد لإيجاد الأساس: الفرق بين الدليلين هو الأس.', 'Divide one term by another to get q: the gap in indices is the power.', '两项相除求公比，下标之差就是指数。'], { k: ['s-ge'] });
  C('m-seq', 'arith', ['المتتابعة الحسابية', 'Arithmetic sequences', '等差数列'], ['a_n=a_1+(n-1)d', 'S_n=\\frac{n(a_1+a_n)}{2}'], null,
    ['الفرق بين كل حدين متتاليين ثابت.', 'The difference between consecutive terms is constant.', '相邻两项的差不变。'],
    ['ضرب الفرق في n بدل n−1.', 'Multiplying d by n instead of n−1.', '公差乘了 n 而不是 n−1。'],
    ['للانتقال من حد إلى آخر أضف d بعدد الخطوات بينهما فقط.', 'To move between terms, add d once per step between them.', '从一项到另一项，加上步数乘以公差即可。'], { k: ['s-ar'], last: 1 });
  /* vectors, complex */
  C('m-vec', 'par', ['توازي المتجهين وتعامدهما', 'Parallel and perpendicular vectors', '向量的平行与垂直'], ['x_1y_2=x_2y_1', 'x_1x_2+y_1y_2=0'], /parallel(?!ogram)|perpendicular|\\perp|collinear|平行(?!四边形)|垂直|共线/i,
    ['كلمة متوازيان أو متعامدان أو على استقامة واحدة.', 'The words parallel, perpendicular or collinear.', '出现平行、垂直或共线。'],
    ['الخلط بين شرط التوازي وشرط التعامد.', 'Swapping the parallel condition with the perpendicular one.', '混淆平行条件与垂直条件。'],
    ['التعامد ← الضرب القياسي صفر؛ التوازي ← نسبة الإحداثيات متساوية.', 'Perpendicular: dot product zero. Parallel: equal coordinate ratios.', '垂直则数量积为零，平行则坐标成比例。'], { k: ['s-par'], pre: ['m-vec.dot'] });
  C('m-vec', 'dot', ['الضرب القياسي والزاوية والطول', 'Dot product, angle and length', '数量积、夹角与模'], ['\\vec a\\cdot\\vec b=|\\vec a||\\vec b|\\cos\\theta', '|\\vec a|=\\sqrt{x^2+y^2}'], /cdot|\bangle\b|\||\bdot\b|数量积|夹角|模/i,
    ['الزاوية بين متجهين أو طول متجه أو نقطة بين متجهين.', 'The angle between vectors, a length, or a dot between two vectors.', '求两向量夹角、模或数量积。'],
    ['جعل طول المجموع مجموع الطولين.', 'Taking the length of a sum as the sum of lengths.', '把和向量的模当成模的和。'],
    ['لإيجاد طول مجموع متجهين: ربّعه وافتح القوس.', 'For the length of a combination, square it and expand.', '求向量和的模，先平方再展开。'], { k: ['s-dot'] });
  C('m-vec', 'coord', ['العمليات على المتجهات وقاعدة المثلث', 'Vector operations and the triangle rule', '向量的线性运算'], ['\\vec{AB}+\\vec{BC}=\\vec{AC}', '\\vec{AB}=(x_B-x_A,\\ y_B-y_A)'], null,
    ['جمع أو طرح متجهات بالإحداثيات أو في شكل هندسي.', 'Adding or subtracting vectors in coordinates or in a figure.', '用坐标或图形进行向量加减。'],
    ['حساب متجه AB بطرح النهاية من البداية.', 'Computing AB as start minus end.', '求 AB 时用起点减终点。'],
    ['متجه منتصف الضلع = نصف مجموع المتجهين من الرأس نفسه.', 'The vector to a midpoint is half the sum of the two vectors from that vertex.', '指向中点的向量等于同起点两向量和的一半。'], { k: ['s-coord'], last: 1 });
  C('m-cplx', 'param', ['شروط العدد التخيلي والحقيقي', 'Conditions: real, purely imaginary, quadrant', '实数、纯虚数条件'], 'z=a+bi:\\ a=0,\\ b\\ne 0\\text{ purely imaginary}', /purely imaginary|is real|real number|quadrant|纯虚数|实数|象限/i,
    ['وسيط داخل عدد مركب وشرط: حقيقي أو تخيلي بحت أو في ربع.', 'A parameter inside a complex number, with a condition: real, purely imaginary or in a quadrant.', '复数含参数，要求为实数、纯虚数或在某象限。'],
    ['نسيان شرط أن الجزء التخيلي لا يساوي صفرًا.', 'Forgetting that the imaginary part must not be zero.', '忘记纯虚数要求虚部不为零。'],
    ['اجعل الجزء الحقيقي صفرًا، ثم احذف كل قيمة تجعل التخيلي صفرًا.', 'Set the real part to zero, then drop any value that also makes the imaginary part zero.', '令实部为零，再舍去使虚部为零的值。'], { k: ['s-par'], pre: ['m-ineq.quad'] });
  C('m-cplx', 'eq', ['معادلات الأعداد المركبة', 'Complex equations', '复数相等与方程'], 'a+bi=c+di\\iff a=c,\\ b=d', /root|solve|z\^[23]|equation|=0|方程|根/i,
    ['معادلة مجهولها عدد مركب، أو مساواة عددين مركبين.', 'An equation whose unknown is complex, or two equal complex numbers.', '未知数为复数的方程，或两复数相等。'],
    ['نسيان أن جذور المعادلة ذات المعاملات الحقيقية تأتي مترافقة.', 'Forgetting that roots come in conjugate pairs when coefficients are real.', '忘记实系数方程的虚根成共轭对出现。'],
    ['ساوِ الحقيقي بالحقيقي والتخيلي بالتخيلي فتحصل على معادلتين.', 'Match real with real and imaginary with imaginary: two equations.', '实部等实部，虚部等虚部，得两个方程。'], { k: ['s-eq'] });
  C('m-cplx', 'alg', ['العمليات على الأعداد المركبة', 'Operations on complex numbers', '复数的运算'], ['i^2=-1', '|z|=\\sqrt{a^2+b^2}', '\\frac{z_1}{z_2}=\\frac{z_1\\bar z_2}{|z_2|^2}'], null,
    ['جمع أو ضرب أو قسمة أعداد فيها i، أو مرافق أو مقياس.', 'Adding, multiplying or dividing numbers with i, or a conjugate or modulus.', '含 i 的加减乘除，或求共轭、模。'],
    ['ترك i² كما هي بدل −١.', 'Leaving i² instead of replacing it by −1.', '忘记把 i² 换成 −1。'],
    ['في القسمة اضرب البسط والمقام في مرافق المقام.', 'When dividing, multiply top and bottom by the denominator’s conjugate.', '除法时分子分母同乘分母的共轭。'], { k: ['s-alg'], last: 1 });
  /* lines & circles */
  C('m-line', 'cline', ['المستقيم والدائرة ووضع دائرتين', 'Line and circle, two circles', '直线与圆、圆与圆的位置'], ['d<r:\\text{ two points}', 'd=r:\\text{ tangent}'], /tangent|chord|intersect.*circle|circle.*(?:line|intersect)|two circles|切线|弦|相切|相交/i,
    ['مستقيم مع دائرة: مماس أو قاطع أو طول وتر.', 'A line with a circle: tangent, secant or chord length.', '直线与圆：相切、相交或弦长。'],
    ['مقارنة المسافة بمربع نصف القطر بدل نصف القطر.', 'Comparing the distance with r² instead of r.', '把距离与半径的平方比较。'],
    ['احسب المسافة من المركز إلى المستقيم أولًا ثم قارنها بنصف القطر.', 'Find the distance from the centre to the line first, then compare it with r.', '先求圆心到直线的距离，再与半径比较。'], { k: ['s-cline'], pre: ['m-line.dist', 'm-line.circle'] });
  C('m-line', 'circle', ['معادلة الدائرة ومركزها', 'Equation of a circle', '圆的方程'], ['(x-a)^2+(y-b)^2=r^2', 'r=\\frac{1}{2}\\sqrt{D^2+E^2-4F}'], /circle|cent(?:re|er)|radius|圆/i,
    ['x² وy² بالمعامل نفسه، أو مركز ونصف قطر.', 'x² and y² with the same coefficient, or a centre and a radius.', 'x²、y² 系数相同，或给出圆心半径。'],
    ['أخذ إشارة المركز كما في المعادلة دون عكسها، أو نسيان جذر r².', 'Reading the centre without flipping its signs, or forgetting to take the root of r².', '圆心坐标忘记变号，或半径忘记开方。'],
    ['المركز = نصف معامل x ونصف معامل y بإشارة معكوسة.', 'The centre is minus half the x and y coefficients.', '圆心坐标是一次项系数一半的相反数。'], { k: ['s-circle'] });
  C('m-line', 'sym', ['التناظر والمنصف العمودي', 'Reflection and perpendicular bisector', '对称与垂直平分线'], '\\left(\\frac{x_1+x_2}{2},\\frac{y_1+y_2}{2}\\right)', /symmetr|bisector|reflect|midpoint|对称|垂直平分|中点/i,
    ['نقطة وصورتها حول مستقيم أو نقطة، أو منصف عمودي لقطعة.', 'A point and its image in a line or point, or a perpendicular bisector.', '点关于直线或点的对称点，或线段的垂直平分线。'],
    ['استخدام ميل القطعة نفسها بدل مقلوبه السالب.', 'Using the segment’s own slope instead of its negative reciprocal.', '用了线段本身的斜率，而不是负倒数。'],
    ['منتصف القطعة يقع على محور التناظر، والقطعة عمودية عليه.', 'The midpoint lies on the mirror line, and the segment is perpendicular to it.', '中点在对称轴上，连线与对称轴垂直。'], { k: ['s-sym'], pre: ['m-line.rel'] });
  C('m-line', 'rel', ['توازي مستقيمين وتعامدهما وتقاطعهما', 'Parallel, perpendicular and intersecting lines', '两直线平行、垂直与交点'], ['k_1=k_2', 'k_1k_2=-1', 'A_1A_2+B_1B_2=0'], /parallel|perpendicular|\\perp|intersection|meet at|intersect|平行|垂直|交点|l_1/i,
    ['مستقيمان معًا: توازٍ أو تعامد أو نقطة تقاطع.', 'Two lines together: parallel, perpendicular or their intersection.', '同时出现两条直线：平行、垂直或求交点。'],
    ['جعل ميل العمودي مقلوب الميل دون السالب.', 'Using the reciprocal without the minus sign for the perpendicular slope.', '垂直时只取倒数而漏掉负号。'],
    ['العمودي على ax+by+c=0 يكتب مباشرة bx−ay+m=0.', 'A perpendicular to ax+by+c=0 is simply bx−ay+m=0.', '与 ax+by+c=0 垂直的直线可设为 bx−ay+m=0。'], { k: ['s-rel'], pre: ['m-line.slope'] });
  C('m-line', 'dist', ['المسافة بين نقطتين وبين نقطة ومستقيم', 'Distances', '距离公式'], ['|AB|=\\sqrt{(x_1-x_2)^2+(y_1-y_2)^2}', 'd=\\frac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}'], /distance|\|AB\||length|距离|长度/i,
    ['كلمة مسافة أو طول قطعة.', 'The word distance or the length of a segment.', '出现距离或线段长度。'],
    ['نسيان القيمة المطلقة أو قسمة الجذر في بُعد النقطة عن المستقيم.', 'Forgetting the absolute value or the square-root divisor in the point–line distance.', '点到直线距离忘记绝对值或分母的根号。'],
    ['ابحث عن ثلاثية فيثاغورس مثل ٣-٤-٥ قبل الحساب.', 'Look for a Pythagorean triple such as 3-4-5 before computing.', '先看是否是 3-4-5 之类的勾股数。'], { k: ['s-dist'] });
  C('m-line', 'quadrant', ['النقطة وربعها في المستوى', 'Points and quadrants', '点与象限'], 'Q_{II}:x<0,\\ y>0', /quadrant|which point|axis|象限|坐标轴/i,
    ['يُسأل في أي ربع تقع نقطة أو على أي محور.', 'You are asked which quadrant or axis a point lies on.', '问点在哪个象限或坐标轴上。'],
    ['ترتيب الأرباع مع عقارب الساعة بدل عكسها.', 'Numbering the quadrants clockwise instead of anticlockwise.', '按顺时针编号象限，应为逆时针。'],
    ['انظر إلى إشارتي x وy فقط.', 'Look only at the signs of x and y.', '只看 x、y 的正负号。'], {});
  C('m-line', 'slope', ['الميل وزاوية الميل', 'Slope and inclination', '斜率与倾斜角'], ['k=\\frac{y_2-y_1}{x_2-x_1}', 'k=\\tan\\theta'], /slope|inclination|斜率|倾斜角/i,
    ['ميل مستقيم أو زاويته مع محور x.', 'The slope of a line or its angle with the x-axis.', '求直线的斜率或倾斜角。'],
    ['قلب الكسر: فرق x على فرق y.', 'Turning the fraction upside down.', '把分式颠倒，写成 x 差比 y 差。'],
    ['ميل سالب ← زاوية منفرجة: ١٨٠° ناقص الزاوية الحادة.', 'Negative slope means an obtuse angle: 180° minus the acute one.', '斜率为负则倾斜角为钝角：180° 减锐角。'], { k: ['s-slope'] });
  C('m-line', 'forms', ['صور معادلة المستقيم', 'Forms of a line’s equation', '直线方程的形式'], ['y-y_0=k(x-x_0)', '\\frac{x}{a}+\\frac{y}{b}=1'], null,
    ['تُطلب معادلة مستقيم من نقطة وميل أو نقطتين أو جزأين مقطوعين.', 'A line’s equation from a point and slope, two points, or intercepts.', '由点斜、两点或截距求直线方程。'],
    ['قراءة الجزء المقطوع من محور x على أنه من محور y.', 'Reading the x-intercept as the y-intercept.', '混淆横截距与纵截距。'],
    ['عوّض النقطة المعطاة في الخيارات؛ يبقى خيار أو اثنان.', 'Substitute the given point into the options; one or two remain.', '把已知点代入选项，通常只剩一两个。'], { k: ['s-forms'], pre: ['m-line.slope'], last: 1 });
  /* conics */
  C('m-conic', 'para', ['القطع المكافئ: البؤرة والدليل', 'Parabola: focus and directrix', '抛物线的焦点与准线'], ['y^2=2px:\\ F(\\frac{p}{2},0)', 'x=-\\frac{p}{2}'], /parabola|directrix|y\^2 ?= ?-?\d*x|x\^2 ?= ?-?\d*y|y ?= ?-?(?:\\frac\{1\}\{\d\})?x\^2|y=\\frac\{x\^2|抛物线|准线/i,
    ['أحد المتغيرين مربّع والآخر من الدرجة الأولى.', 'One variable is squared and the other is not.', '一个变量是平方，另一个是一次。'],
    ['أخذ معامل x كاملًا بدل ربعه.', 'Using the whole coefficient instead of a quarter of it.', '直接用系数，而应取系数的四分之一。'],
    ['ضع المعادلة على صورة y²=ax: البؤرة a/4 والدليل −a/4.', 'Write y²=ax: the focus is a/4 and the directrix −a/4.', '化为 y²=ax，焦点为 a/4，准线为 −a/4。'], { k: ['s-para'] });
  C('m-conic', 'hyp', ['القطع الزائد', 'Hyperbola', '双曲线'], ['c^2=a^2+b^2', 'y=\\pm\\frac{b}{a}x'], /hyperbola|asymptote|x\^2\}\{\d+\} ?-|x\^2 ?- ?y\^2|双曲线|渐近线|-\\frac\{y\^2/i,
    ['إشارة طرح بين الحدين المربّعين.', 'A minus sign between the two squared terms.', '两个平方项之间是减号。'],
    ['استخدام c²=a²−b² الخاصة بالقطع الناقص.', 'Using c²=a²−b², which belongs to the ellipse.', '误用椭圆的 c²=a²−b²。'],
    ['a² هو المقام تحت الحد الموجب دائمًا، وc أكبر من a.', 'a² is always under the positive term, and c is greater than a.', 'a² 总在正项的分母下，且 c 大于 a。'], { k: ['s-hyp'] });
  C('m-conic', 'ell', ['القطع الناقص', 'Ellipse', '椭圆'], ['c^2=a^2-b^2', '|PF_1|+|PF_2|=2a', 'e=\\frac{c}{a}'], null,
    ['إشارة جمع بين الحدين المربّعين بمقامين مختلفين.', 'A plus sign between squared terms with different denominators.', '两个平方项相加且分母不同。'],
    ['اعتبار a² المقام تحت x دائمًا؛ وهو المقام الأكبر.', 'Taking a² as the number under x; it is the larger denominator.', '以为 a² 总在 x 下面，其实是较大的分母。'],
    ['المقام الأكبر يحدد المحور الذي عليه البؤرتان.', 'The larger denominator tells you which axis holds the foci.', '较大的分母决定焦点在哪条轴上。'], { k: ['s-ell'], last: 1 });
  /* solid geometry, probability */
  C('m-solid', 'space', ['الإحداثيات والمتجهات في الفضاء', 'Coordinates and vectors in space', '空间直角坐标与向量'], ['|AB|=\\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}', '\\cos\\theta=\\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|}'], /空间直角坐标|xOy|yOz|xOz/,
    ['نقاط أو متجهات بثلاثة إحداثيات.', 'Points or vectors with three coordinates.', '出现三个坐标的点或向量。'],
    ['نسيان الإحداثي الثالث.', 'Forgetting the third coordinate.', '漏掉竖坐标。'],
    ['ضع أحد رؤوس الشكل عند نقطة الأصل وخذ الحرف وحدة.', 'Put one vertex at the origin and take the edge as 1.', '以一个顶点为原点，棱长取1。'], { k: ['space'], pre: ['m-vec.coord'] });
  C('m-solid', 'sphere', ['الكرة: الحجم والمساحة', 'Spheres', '球的体积与表面积'], ['V=\\frac{4}{3}\\pi R^3', 'S=4\\pi R^2'], /sphere|ball|球/i,
    ['كرة نصف قطرها معلوم، أو كرة تحيط بمكعب.', 'A sphere of known radius, or a sphere around a cube.', '已知半径的球，或正方体的外接球。'],
    ['الخلط بين قانون الحجم وقانون المساحة.', 'Mixing up the volume and surface-area formulas.', '混淆体积公式与表面积公式。'],
    ['قطر المكعب هو قطر الكرة المحيطة به.', 'A cube’s space diagonal is the diameter of its circumscribed sphere.', '正方体的体对角线等于外接球直径。'], {});
  C('m-solid', 'cone', ['المخروط والهرم', 'Cones and pyramids', '圆锥与棱锥'], ['V=\\frac{1}{3}Sh', 'S_{side}=\\pi rl'], /cone|pyramid|锥/i,
    ['مجسم له رأس واحد وقاعدة.', 'A solid with one apex and a base.', '只有一个顶点和一个底面的几何体。'],
    ['نسيان الثلث، أو استخدام الراسم مكان الارتفاع.', 'Forgetting the one third, or using the slant height as the height.', '忘记乘三分之一，或把母线当成高。'],
    ['نصف القطر والارتفاع والراسم مثلث قائم.', 'Radius, height and slant height form a right triangle.', '底面半径、高和母线构成直角三角形。'], {});
  C('m-solid', 'spatial', ['العلاقات بين المستقيمات والمستويات', 'Lines and planes in space', '空间直线与平面的位置关系'], 'a\\parallel b,\\ b\\perp\\alpha\\Rightarrow a\\perp\\alpha', /plane|skew|perpendicular|parallel|平面|直线|异面|垂直|平行/i,
    ['عبارات عن مستقيمات ومستويات: توازٍ وتعامد.', 'Statements about lines and planes: parallel or perpendicular.', '关于直线与平面平行、垂直的命题。'],
    ['افتراض أن مستقيمين موازيين للمستوى نفسه متوازيان.', 'Assuming two lines parallel to the same plane are parallel to each other.', '误以为平行于同一平面的两直线互相平行。'],
    ['ارسم غرفة: الجدران مستويات والحواف مستقيمات، وابحث عن مثال معاكس.', 'Use a room: walls are planes and edges are lines; look for a counter-example.', '把房间当模型：墙是平面，棱是直线，找反例。'], {});
  C('m-solid', 'prism', ['المكعب ومتوازي المستطيلات والأسطوانة', 'Cubes, boxes and cylinders', '正方体、长方体与圆柱'], ['V=Sh', 'd=\\sqrt{a^2+b^2+c^2}'], null,
    ['مجسم له قاعدتان متطابقتان.', 'A solid with two identical bases.', '有两个全等底面的几何体。'],
    ['حساب المساحة الجانبية وحدها عند طلب الكلية.', 'Giving the lateral area when the total is asked.', '求全面积时只算了侧面积。'],
    ['الحجم = مساحة القاعدة × الارتفاع مهما كان شكل القاعدة.', 'Volume is base area times height whatever the base shape.', '体积等于底面积乘高，与底面形状无关。'], { last: 1 });
  /* derivatives (official syllabus: functions module) */
  C('m-deriv', 'def', ['تعريف المشتقة ومعدل التغير', 'Definition of the derivative, rate of change', '导数的定义与变化率'], "f'(a)=\\lim_{h\\to 0}\\frac{f(a+h)-f(a)}{h}", /rate of change|\\lim|instantaneous|变化率|瞬时/i,
    ['نهاية فيها فرق قيمتين للدالة مقسوم على زيادة، أو سؤال عن متوسط التغير أو السرعة اللحظية.', 'A limit with a difference of two values over a change, or an average rate or instantaneous velocity.', '出现函数值之差与增量之比的极限，或求平均变化率、瞬时速度。'],
    ['إهمال معامل الزيادة داخل الدالة.', 'Ignoring the coefficient of the change inside the function.', '忽略函数内增量的系数。'],
    ['اضرب المشتقة في معامل h.', 'Multiply the derivative by the coefficient of h.', '导数乘以h的系数。'], { k: ['d-def'], pre: ['m-func.eval'] });
  C('m-deriv', 'tangent', ['المماس والمعنى الهندسي', 'Tangent and geometric meaning', '切线与几何意义'], ["k=f'(x_0)", "y-y_0=f'(x_0)(x-x_0)"], /tangent|切线/i,
    ['كلمة مماس أو ميل منحنى عند نقطة.', 'The word tangent, or the slope of a curve at a point.', '出现“切线”或曲线在某点的斜率。'],
    ['استعمال قيمة الدالة بدل المشتقة ميلًا للمماس.', 'Using the value of the function as the slope.', '把函数值当成斜率。'],
    ['عوّض النقطة في الخيارات ثم قارن الميل.', 'Put the point into the options, then compare slopes.', '先代点再比较斜率。'], { k: ['d-tan'], pre: ['m-deriv.rules', 'm-line.forms'] });
  C('m-deriv', 'opt', ['أكبر قيمة وأصغر قيمة وتطبيقات', 'Greatest and least values', '最值及应用'], "f'(x)=0", /greatest|least value|volume greatest|最大值|最小值|最大面积|容积/i,
    ['فترة مغلقة مع كلمة أكبر أو أصغر، أو مسألة تصميم بأكبر مساحة أو حجم.', 'A closed interval with greatest or least, or a design problem.', '闭区间求最值，或面积、体积最大问题。'],
    ['نسيان قيم الدالة عند طرفي الفترة.', 'Forgetting the ends of the interval.', '忘记端点的函数值。'],
    ['احسب عند جذور المشتقة والطرفين فقط وقارن.', 'Work out the values at the critical points and the ends only.', '只算驻点和端点再比较。'], { k: ['d-opt'], pre: ['m-deriv.mono'] });
  C('m-deriv', 'mono', ['التزايد والتناقص والقيم المحلية', 'Monotonicity and local extremes', '单调性与极值'], ["f'(x)>0\\Rightarrow\\text{increasing}", "f'(x)<0\\Rightarrow\\text{decreasing}"], /increases|decreases|local|extreme|递增|递减|极值|极大/i,
    ['سؤال عن فترات التزايد أو التناقص أو عن قيمة عظمى محلية.', 'Asked for intervals of increase or decrease, or a local maximum.', '求单调区间或极值。'],
    ['الخلط بين موضع القيمة القصوى وقيمتها.', 'Mixing up where the extreme is and its value.', '混淆极值点与极值。'],
    ['إشارة أكبر حد تحدد سلوك الطرفين.', 'The sign of the leading term decides the ends.', '首项符号决定两端走势。'], { k: ['d-mono'], pre: ['m-deriv.rules', 'm-func.mono'] });
  C('m-deriv', 'rules', ['قواعد الاشتقاق', 'Rules of differentiation', '求导法则'], ["(x^n)'=nx^{n-1}", "(uv)'=u'v+uv'", "(\\sin x)'=\\cos x", "(\\ln x)'=\\frac{1}{x}"], null,
    ["يُطلب $f'(x)$ أو قيمتها عند عدد.", "You are asked for $f'(x)$ or its value.", "求 $f'(x)$ 或其值。"],
    ['نسيان إنقاص الأس أو إبقاء الثابت.', 'Forgetting to lower the power, or keeping the constant.', '忘记指数减1或保留常数项。'],
    ['قارن الحد الأول والأخير فقط مع الخيارات.', 'Compare only the first and last terms with the options.', '只比较首末两项。'], { k: ['d-rules'], pre: ['m-deriv.def'], last: 1 });
  C('m-prob', 'normal', ['التوزيع الطبيعي', 'Normal distribution', '正态分布'], ['X\\sim N(\\mu,\\sigma^2)', 'P(X>\\mu+a)=P(X<\\mu-a)'], /normal distribution|\\sim N\(|正态/i,
    ['رمز $N(\\mu,\\sigma^2)$ أو كلمة التوزيع الطبيعي.', 'The symbol $N(\\mu,\\sigma^2)$ or the words normal distribution.', '出现 $N(\\mu,\\sigma^2)$ 或“正态分布”。'],
    ['اعتبار العدد الثاني انحرافًا معياريًا وهو التباين.', 'Taking the second number as the standard deviation; it is the variance.', '把第二个参数当作标准差，它是方差。'],
    ['ارسم الجرس وضع المتوسط في الوسط ثم استعمل التماثل.', 'Sketch the bell, put the mean in the middle and use symmetry.', '画钟形曲线，利用对称性。'], { k: ['normal'], pre: ['m-prob.stat'] });
  C('m-prob', 'stat', ['المتوسط والتباين والوسيط', 'Mean, variance and median', '平均数、方差与中位数'], ['\\bar x=\\frac{1}{n}\\sum x_i', 's^2=\\frac{1}{n}\\sum(x_i-\\bar x)^2'], /mean|average|variance|median|standard deviation|平均|方差|中位数|标准差/i,
    ['قائمة بيانات ويُطلب متوسط أو تباين أو وسيط.', 'A list of data, asked for its mean, variance or median.', '给出一组数据，求平均数、方差或中位数。'],
    ['نسيان ترتيب البيانات قبل أخذ الوسيط.', 'Forgetting to sort the data before taking the median.', '求中位数前没有先排序。'],
    ['إضافة ثابت لكل البيانات لا تغيّر التباين، وضربها في k يضربه في k².', 'Adding a constant leaves the variance unchanged; multiplying by k multiplies it by k².', '每个数加常数方差不变，乘 k 则方差乘 k²。'], {});
  C('m-prob', 'count', ['العدّ والتباديل والتوافيق', 'Counting, permutations and combinations', '排列与组合'], ['A_n^m=\\frac{n!}{(n-m)!}', 'C_n^m=\\frac{n!}{m!(n-m)!}'], /how many (?:ways|different|numbers|arrangements)|arrang|in how many|binomial|coefficient|多少种|排列|组合|展开/i,
    ['كم طريقة، كم ترتيبًا، كم لجنة؟', 'How many ways, arrangements or committees?', '问有多少种方法、排法或选法。'],
    ['استخدام التباديل حيث لا يهم الترتيب.', 'Using permutations when order does not matter.', '与顺序无关时误用排列。'],
    ['اسأل: هل تبديل مكان اثنين يعطي نتيجة جديدة؟ نعم ← تباديل، لا ← توافيق.', 'Ask whether swapping two gives a new result: yes is a permutation, no is a combination.', '交换两个位置结果是否不同：不同用排列，相同用组合。'], {});
  C('m-prob', 'cond', ['الاحتمال الكلي والحوادث المستقلة', 'Total probability and independent events', '全概率与独立事件'], ['P(AB)=P(A)P(B)', 'P(B)=\\sum P(A_i)P(B|A_i)'], /factor|independent|best|pass rate|%|given that|survey|独立|合格率|条件概率/i,
    ['مصادر مختلفة لكل منها نسبة، أو مراحل متتابعة.', 'Several sources each with a rate, or successive stages.', '多个来源各有比例，或分步进行的试验。'],
    ['جمع الاحتمالات بدل ضربها عند اجتماع الحوادث.', 'Adding probabilities instead of multiplying them for “and”.', '求同时发生时把概率相加而不是相乘。'],
    ['ارسم شجرة: اضرب على الفرع واجمع بين الفروع.', 'Draw a tree: multiply along a branch, add across branches.', '画树状图：沿分支相乘，不同分支相加。'], { pre: ['m-prob.classic'] });
  C('m-prob', 'classic', ['الاحتمال بالعدّ', 'Classical probability', '古典概型'], 'P=\\frac{m}{n},\\ P(\\bar A)=1-P(A)', null,
    ['سحب كرات أو رمي نرد ونتائج متساوية الفرصة.', 'Drawing balls or rolling dice with equally likely outcomes.', '摸球、掷骰子等等可能的试验。'],
    ['عدّ الحالات بترتيب في البسط ودون ترتيب في المقام.', 'Counting with order on top and without order below.', '分子按有序数、分母按无序数。'],
    ['عبارة «على الأقل» ← احسب المكمّل واطرحه من ١.', '“At least” means: find the complement and subtract from 1.', '遇到“至少”就用 1 减去对立事件的概率。'], { pre: ['m-prob.count'], last: 1 });
  /* the formula summary lesson has no questions of its own */
};
