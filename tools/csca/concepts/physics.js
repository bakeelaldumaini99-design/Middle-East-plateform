'use strict';
/* Physics concepts; same form as math.js */
module.exports = C => {
  C('p-kin', 'scalar', ['الكميات المتجهة والقياسية', 'Vectors and scalars', '矢量与标量'], '\\vec v=\\frac{\\Delta\\vec x}{\\Delta t}', /vector|scalar|矢量|标量/i,
    ['يُسأل أي كمية لها اتجاه وأيها ليس لها.', 'You are asked which quantity has a direction and which does not.', '问哪个物理量有方向、哪个没有。'],
    ['عدّ السرعة القياسية (speed) متجهًا مثل السرعة المتجهة (velocity).', 'Treating speed as a vector like velocity.', '把速率当成矢量。'],
    ['المتجهات الشائعة: الإزاحة والسرعة والتسارع والقوة وكمية الحركة وشدة المجال.', 'Common vectors: displacement, velocity, acceleration, force, momentum, field strength.', '常见矢量：位移、速度、加速度、力、动量、场强。']);
  C('p-kin', 'graph', ['الرسوم البيانية للحركة', 'Motion graphs', '运动图像'], ['k_{x-t}=v', 'k_{v-t}=a', 'S_{v-t}=x'], /graph|图像|图象/i,
    ['رسم للموضع أو السرعة مع الزمن.', 'A position–time or velocity–time graph.', '给出位移—时间或速度—时间图像。'],
    ['قراءة رسم الموضع كأنه رسم سرعة.', 'Reading a position graph as if it were a velocity graph.', '把位移图像当成速度图像来读。'],
    ['انظر إلى اسم المحور الرأسي أولًا: ميل الموضع سرعة، والمساحة تحت السرعة إزاحة.', 'Read the vertical axis first: slope of position is velocity, area under velocity is displacement.', '先看纵轴：位移图斜率是速度，速度图面积是位移。'], { pre: ['p-kin.uniacc'] });
  C('p-kin', 'projectile', ['المقذوف الأفقي', 'Horizontal projectile', '平抛运动'], ['x=v_0t', 'h=\\frac{1}{2}gt^2'], /horizontally|projected|projectile|平抛|水平抛/i,
    ['جسم يُقذف أفقيًا من ارتفاع.', 'An object thrown horizontally from a height.', '物体从某高度水平抛出。'],
    ['جعل زمن السقوط معتمدًا على سرعة القذف.', 'Making the fall time depend on the launch speed.', '以为下落时间与初速度有关。'],
    ['الارتفاع وحده يحدد الزمن؛ وعند الاصطدام اجمع السرعتين بفيثاغورس.', 'Height alone fixes the time; combine the two velocities with Pythagoras at impact.', '时间只由高度决定；落地速度用勾股定理合成。'], { pre: ['p-kin.fall'] });
  C('p-kin', 'fall', ['السقوط الحر والقذف الرأسي', 'Free fall and vertical throw', '自由落体与竖直上抛'], ['v^2=2gh', 'h=\\frac{1}{2}gt^2', 'v=gt'], /fall|drop|thrown (?:straight |vertically )?up|bounces|released from rest|自由落|上抛|竖直/i,
    ['جسم يسقط من السكون أو يُقذف إلى أعلى دون مقاومة هواء.', 'An object falls from rest or is thrown up without air resistance.', '物体由静止下落或竖直上抛，不计空气阻力。'],
    ['حساب المسافة المقطوعة وإعطاؤها جوابًا عن الارتفاع المتبقي.', 'Giving the distance fallen when the remaining height is asked.', '求离地高度时却答了下落距离。'],
    ['احفظ مع g=10: بعد ١ ث ٥ م، ٢ ث ٢٠ م، ٣ ث ٤٥ م.', 'With g=10 remember 5 m after 1 s, 20 m after 2 s, 45 m after 3 s.', '取 g=10：1 秒 5 米，2 秒 20 米，3 秒 45 米。'], { pre: ['p-kin.uniacc'] });
  C('p-kin', 'displacement', ['المسافة والإزاحة والسرعة المتوسطة', 'Distance, displacement and average velocity', '路程、位移与平均速度'], '\\bar v=\\frac{\\Delta x}{\\Delta t}', /displacement and|distance and displacement|average (?:velocity|speed)|semicircle|revolution|full circle|midpoint|its displacement and|bridge|quarter‑circle track|位移和路程|平均速度/i,
    ['مسار منحنٍ أو ذهاب وعودة ويُطلب الفرق بين المسافة والإزاحة.', 'A curved path or a there-and-back trip, asking for distance or displacement.', '曲线或往返运动，区分路程与位移。'],
    ['استخدام طول المسار بدل الخط المستقيم بين البداية والنهاية.', 'Using the path length instead of the straight line from start to end.', '用轨迹长度代替始末两点的直线距离。'],
    ['ارسم سهمًا من البداية إلى النهاية: طوله هو الإزاحة. دورة كاملة ← الإزاحة صفر.', 'Draw an arrow from start to end: that is displacement. A full lap gives zero.', '从起点向终点画箭头就是位移；绕一整圈位移为零。']);
  C('p-kin', 'uniacc', ['الحركة بتسارع منتظم', 'Uniformly accelerated motion', '匀变速直线运动'], ['v=v_0+at', 'x=v_0t+\\frac{1}{2}at^2', 'v^2-v_0^2=2ax'], /accelerat|decelerat|starting from rest|from rest|brak|匀变速|匀加速|匀减速|加速度/i,
    ['تسارع ثابت، والمعطى ثلاث كميات من: السرعتين والتسارع والزمن والمسافة.', 'Constant acceleration with three of: two speeds, acceleration, time, distance.', '加速度恒定，已知速度、加速度、时间、位移中的三个。'],
    ['نسيان تحويل كم/س إلى م/ث، أو إهمال مسافة زمن رد الفعل.', 'Forgetting to convert km/h to m/s, or leaving out the reaction-time distance.', '忘记把 km/h 换成 m/s，或漏掉反应时间内的距离。'],
    ['إن لم يُذكر الزمن فاستخدم v²−v₀²=2ax مباشرة.', 'If time is not mentioned, go straight to v²−v₀²=2ax.', '题中没有时间就直接用 v²−v₀²=2ax。']);
  C('p-kin', 'uniform', ['الحركة المنتظمة والإطار المرجعي', 'Uniform motion and reference frames', '匀速运动与参考系'], 'x=vt', null,
    ['السرعة ثابتة، أو سؤال «بالنسبة إلى ماذا يتحرك؟».', 'The speed is constant, or you are asked what the motion is relative to.', '速度不变，或问以什么为参考系。'],
    ['خلط الوحدات: دقائق مع كيلومترات في الساعة.', 'Mixing units: minutes with km/h.', '单位混用：分钟与 km/h。'],
    ['اقسم على ٣٫٦ للتحويل من كم/س إلى م/ث.', 'Divide by 3.6 to go from km/h to m/s.', 'km/h 化 m/s 除以 3.6。'], { last: 1 });
  C('p-newton', 'units', ['الوحدات الأساسية في النظام الدولي', 'SI base units', '国际单位制基本单位'], '1\\,N=1\\,kg\\cdot m/s^2', /\bSI\b|base unit|units of|closest to/,
    ['يُسأل عن وحدة كمية أو أيها وحدة أساسية.', 'A quantity’s unit, or which unit is a base unit, is asked.', '问某物理量的单位或哪个是基本单位。'],
    ['عدّ النيوتن وحدة أساسية؛ وهو مشتق.', 'Calling the newton a base unit; it is derived.', '把牛顿当成基本单位，其实是导出单位。'],
    ['في الميكانيكا ثلاث وحدات أساسية فقط: متر، كيلوغرام، ثانية.', 'Mechanics has only three base units: metre, kilogram, second.', '力学基本单位只有三个：米、千克、秒。']);
  C('p-newton', 'inertia', ['القصور الذاتي وقانون نيوتن الأول', 'Inertia and Newton’s first law', '惯性与牛顿第一定律'], '\\sum F=0\\Rightarrow v=\\text{const}', /inertia|lurch|seat belt|because|惯性/i,
    ['سؤال تفسيري عن الفرملة أو حزام الأمان أو الاستمرار في الحركة.', 'An explanation question about braking, seat belts or keeping moving.', '解释刹车前倾、安全带等现象。'],
    ['القول إن السرعة الأكبر تعني قصورًا أكبر.', 'Saying that a faster object has more inertia.', '以为速度越大惯性越大。'],
    ['القصور يعتمد على الكتلة وحدها.', 'Inertia depends on mass alone.', '惯性只与质量有关。']);
  C('p-newton', 'pairs', ['الفعل ورد الفعل', 'Action and reaction', '作用力与反作用力'], '\\vec F_{12}=-\\vec F_{21}', /reaction|third law|反作用|第三定律/i,
    ['يُسأل عن رد فعل قوة معيّنة.', 'The reaction to a particular force is asked.', '问某个力的反作用力。'],
    ['الخلط بينه وبين قوتين متزنتين على جسم واحد.', 'Confusing it with two balanced forces on one body.', '与作用在同一物体上的平衡力混淆。'],
    ['بدّل الجسمين في الجملة: «أ يؤثر على ب» ← «ب يؤثر على أ».', 'Swap the two bodies in the sentence: “A acts on B” becomes “B acts on A”.', '把句子中两物体对调：甲对乙 → 乙对甲。']);
  C('p-newton', 'weight', ['الوزن والكتلة وتغيّر الجاذبية', 'Weight, mass and different gravity', '重力与质量'], 'G=mg', /weigh|moon|mars|gravity is|重力|月球|火星/i,
    ['جسم على الأرض والقمر أو المريخ، أو تحويل بين الكتلة والوزن.', 'An object on Earth, the Moon or Mars, or a mass–weight conversion.', '地球、月球或火星上的重力，或质量与重力换算。'],
    ['جعل الكتلة تتغير على القمر.', 'Changing the mass on the Moon.', '以为在月球上质量会改变。'],
    ['الكتلة ثابتة في كل مكان؛ تتغير g فقط.', 'Mass never changes; only g does.', '质量处处不变，只有 g 改变。']);
  C('p-newton', 'lift', ['الوزن الظاهري في المصعد والرافعة', 'Apparent weight: lifts and cranes', '超重与失重'], 'N=m(g\\pm a)', /lift|elevator|crane|电梯|升降|起重/i,
    ['شخص في مصعد أو حمل ترفعه رافعة بتسارع.', 'A person in a lift or a load raised by a crane with acceleration.', '电梯中的人或被起重机加速吊起的重物。'],
    ['ربط الزيادة باتجاه الحركة لا باتجاه التسارع.', 'Linking heavier to the direction of motion instead of acceleration.', '按运动方向而不是加速度方向判断超重。'],
    ['التسارع إلى أعلى ← أجمع a مع g، وإلى أسفل ← أطرحه.', 'Acceleration up: add a to g. Down: subtract it.', '加速度向上用 g 加 a，向下用 g 减 a。'], { pre: ['p-newton.second'] });
  C('p-newton', 'incline', ['الجسم على مستوى مائل', 'Block on an incline', '斜面上的物体'], ['a=g\\sin\\theta', 'a=g(\\sin\\theta-\\mu\\cos\\theta)'], /incline|slope|wedge|斜面/i,
    ['سطح مائل بزاوية معلومة.', 'A surface tilted at a known angle.', '已知倾角的斜面。'],
    ['وضع cos مكان sin للمركبة الموازية للسطح.', 'Using cos instead of sin for the component along the slope.', '沿斜面分力误用余弦。'],
    ['سطح أملس بزاوية ٣٠° ← التسارع ٥ دائمًا مهما كانت الكتلة (g=10).', 'A smooth 30° incline always gives a=5 whatever the mass (g=10).', '光滑 30° 斜面加速度恒为 5，与质量无关（g=10）。'], { pre: ['p-newton.second'] });
  C('p-newton', 'second', ['قانون نيوتن الثاني', 'Newton’s second law', '牛顿第二定律'], 'F_{net}=ma', null,
    ['قوة وكتلة وتسارع، وقد يوجد احتكاك أو قوتان.', 'A force, a mass and an acceleration, perhaps with friction or two forces.', '涉及力、质量、加速度，可能有摩擦或两个力。'],
    ['وضع قوة السحب وحدها دون طرح الاحتكاك.', 'Using only the pull without subtracting friction.', '只代入拉力，忘记减去摩擦力。'],
    ['احسب المحصلة أولًا ثم اقسم على الكتلة؛ وإن وُجد زمن ومسافة فأوجد a من الحركة.', 'Find the net force, then divide by mass; if time and distance are given, get a from the motion first.', '先求合力再除以质量；若给出时间和位移，先由运动求 a。'], { last: 1, pre: ['p-kin.uniacc', 'p-force.resultant'] });
  C('p-force', 'spring', ['قانون هوك والنابض', 'Hooke’s law', '胡克定律'], 'F=kx', /spring|弹簧/i,
    ['نابض يُشدّ أو يُضغط.', 'A spring that is stretched or compressed.', '弹簧被拉伸或压缩。'],
    ['استخدام طول النابض كله بدل مقدار التغير في طوله.', 'Using the spring’s full length instead of the change in length.', '用弹簧总长代替形变量。'],
    ['اكتب x = الطول الجديد − الطول الطبيعي قبل أي حساب، وبالمتر.', 'Write x = new length − natural length first, in metres.', '先算形变量 x，并化为米。']);
  C('p-force', 'friction', ['الاحتكاك الساكن والحركي', 'Static and kinetic friction', '静摩擦与滑动摩擦'], ['f=\\mu N', '0\\le f_s\\le f_{max}'], /friction|\\mu|rough|摩擦/i,
    ['سطح خشن أو معامل احتكاك، والجسم ساكن أو متحرك.', 'A rough surface or a friction coefficient, with the body at rest or moving.', '粗糙面或给出摩擦因数，物体静止或运动。'],
    ['حساب μN لجسم لم يتحرك بعد؛ فالاحتكاك الساكن يساوي قوة السحب.', 'Computing μN for a body that has not moved; static friction equals the pull.', '物体未动却用 μN，静摩擦力等于拉力。'],
    ['قارن السحب بأقصى احتكاك أولًا: أصغر ← الاحتكاك = السحب.', 'Compare the pull with the maximum friction first: if smaller, friction equals the pull.', '先比较拉力与最大静摩擦力：较小时摩擦力等于拉力。'], { pre: ['p-force.balance'] });
  C('p-force', 'resultant', ['محصلة القوى', 'Resultant force', '力的合成'], ['|F_1-F_2|\\le F\\le F_1+F_2', 'F=\\sqrt{F_1^2+F_2^2}\\ (\\perp)'], /resultant|smallest possible|right angles|perpendicular forces|two forces|three forces|合力/i,
    ['قوتان أو ثلاث والمطلوب المحصلة أو مداها.', 'Two or three forces, asked for the resultant or its range.', '两个或三个力，求合力或合力范围。'],
    ['جمع القوتين المتعامدتين جمعًا عاديًا.', 'Adding perpendicular forces as plain numbers.', '把互相垂直的力直接相加。'],
    ['المحصلة الممكنة بين الفرق والمجموع؛ وأي خيار خارج هذا المدى مستحيل.', 'The resultant lies between the difference and the sum; anything outside is impossible.', '合力在两力之差与之和之间，超出即不可能。']);
  C('p-force', 'concept', ['مفهوم القوة وعناصرها', 'What a force is', '力的概念与三要素'], '\\vec F', /elements|statement about force|SI unit|vector|quantit|三要素|矢量|单位/i,
    ['سؤال نظري عن عناصر القوة أو وحدتها.', 'A theory question about the elements or unit of a force.', '关于力的三要素或单位的概念题。'],
    ['ذكر الكتلة ضمن عناصر القوة.', 'Listing mass among the elements of a force.', '把质量当成力的要素。'],
    ['ثلاثة عناصر: المقدار والاتجاه ونقطة التأثير.', 'Three elements: magnitude, direction, point of application.', '三要素：大小、方向、作用点。']);
  C('p-force', 'balance', ['اتزان الجسم', 'Equilibrium', '物体的平衡'], '\\sum F=0', null,
    ['الجسم ساكن أو يتحرك بسرعة ثابتة.', 'The body is at rest or moving at constant velocity.', '物体静止或匀速运动。'],
    ['الظن أن السرعة الثابتة تحتاج قوة محصلة.', 'Thinking constant velocity needs a net force.', '以为匀速运动需要合力。'],
    ['سرعة ثابتة تعني أن كل قوة تقابلها أخرى مساوية لها.', 'Constant velocity means every force is balanced by an equal one.', '匀速就意味着各力平衡。'], { last: 1 });
  C('p-mag', 'flux', ['التدفق المغناطيسي', 'Magnetic flux', '磁通量'], '\\Phi=BS\\cos\\theta', /\bflux\b(?! density)|normal makes|磁通量/i,
    ['ملف مساحته معلومة داخل مجال مغناطيسي.', 'A coil of known area in a magnetic field.', '已知面积的线圈处在磁场中。'],
    ['أخذ زاوية السطح مع المجال بدل زاوية العمودي عليه.', 'Using the angle of the plane instead of the angle of its normal.', '用平面与磁场的夹角代替法线与磁场的夹角。'],
    ['السطح عمودي على المجال ← أكبر تدفق؛ موازٍ له ← صفر.', 'Plane perpendicular to B gives maximum flux; parallel gives zero.', '平面与磁场垂直时最大，平行时为零。']);
  C('p-mag', 'lorentz', ['حركة الشحنة في المجال المغناطيسي', 'Charge in a magnetic field', '带电粒子在磁场中的运动'], ['f=qvB', 'r=\\frac{mv}{qB}', 'T=\\frac{2\\pi m}{qB}'], /particle|charge|proton|electron|Lorentz|radius|粒子|电荷|洛伦兹/i,
    ['جسيم مشحون يدخل مجالًا مغناطيسيًا عموديًا.', 'A charged particle entering a magnetic field at right angles.', '带电粒子垂直进入匀强磁场。'],
    ['جعل زمن الدورة معتمدًا على السرعة.', 'Making the period depend on the speed.', '以为周期与速度有关。'],
    ['القوة المغناطيسية لا تبذل شغلًا فلا تتغير السرعة؛ يتغير الاتجاه فقط.', 'The magnetic force does no work: speed stays the same, only direction changes.', '洛伦兹力不做功，速率不变只改变方向。'], { pre: ['p-circ.basic'] });
  C('p-mag', 'concept', ['كثافة الفيض وخطوط المجال', 'Field strength and field lines', '磁感应强度与磁感线'], 'B=\\frac{F}{IL}', /unit|field lines?|statement|direction of the field|单位|磁感线|说法/i,
    ['سؤال عن الوحدات أو اتجاه المجال أو خطوطه.', 'A question on units, field direction or field lines.', '问单位、磁场方向或磁感线。'],
    ['الخلط بين التسلا والويبر.', 'Mixing up tesla and weber.', '混淆特斯拉与韦伯。'],
    ['التسلا للمجال B، والويبر للتدفق Φ.', 'Tesla is for B, weber for flux.', 'B 的单位是 T，Φ 的单位是 Wb。']);
  C('p-mag', 'ampere', ['القوة على سلك يحمل تيارًا', 'Force on a current-carrying wire', '安培力'], 'F=BIL\\sin\\theta', null,
    ['سلك طوله معلوم وفيه تيار داخل مجال.', 'A wire of known length carrying a current in a field.', '已知长度的通电导线在磁场中。'],
    ['نسيان الزاوية، أو أن القوة صفر إذا كان السلك موازيًا للمجال.', 'Forgetting the angle, or that the force is zero when the wire is parallel to the field.', '忘记夹角，或忘记导线与磁场平行时力为零。'],
    ['القوة بين صفر وBIL؛ أي قيمة أكبر مستحيلة.', 'The force lies between 0 and BIL; anything larger is impossible.', '安培力在 0 与 BIL 之间，更大的值不可能。'], { last: 1 });
  C('p-circ', 'shared', ['نقاط على الجسم الدوار نفسه', 'Points on the same rotating body', '同轴转动与皮带传动'], ['\\omega_A=\\omega_B\\text{ (same axis)}', 'v_A=v_B\\text{ (same belt)}'], /blade|disk|wheel|Points A and B|sprocket|bicycle|pivot|rotating|同轴|圆盘|风扇|自行车/i,
    ['نقطتان على قرص أو مروحة أو دراجة.', 'Two points on a disk, a fan or a bicycle.', '圆盘、风扇或自行车上的两点。'],
    ['جعل السرعة الخطية متساوية لنقاط المحور الواحد.', 'Making linear speeds equal for points on the same axis.', '以为同轴各点线速度相等。'],
    ['محور واحد ← السرعة الزاوية متساوية؛ سلسلة واحدة ← السرعة الخطية متساوية.', 'Same axis: equal angular speed. Same chain: equal linear speed.', '同轴角速度相等，同链条线速度相等。']);
  C('p-circ', 'centripetal', ['القوة والتسارع المركزيان', 'Centripetal force and acceleration', '向心力与向心加速度'], ['a=\\frac{v^2}{r}=\\omega^2r', 'F=m\\frac{v^2}{r}'], /centripetal|acceleration|force|tension|向心|gravitation/i,
    ['جسم يدور والمطلوب التسارع أو القوة نحو المركز.', 'A body moving in a circle, asked for the acceleration or force towards the centre.', '做圆周运动的物体，求向心加速度或向心力。'],
    ['إضافة القوة المركزية كأنها قوة جديدة؛ هي محصلة القوى الموجودة.', 'Adding centripetal force as an extra force; it is the resultant of the existing ones.', '把向心力当成额外的力，其实是合力。'],
    ['حدّد القوى الحقيقية (شد، احتكاك، وزن) ثم ساوِ محصلتها بـ mv²/r.', 'List the real forces, then set their resultant equal to mv²/r.', '先列出真实的力，再令合力等于 mv²/r。'], { pre: ['p-newton.second'] });
  C('p-circ', 'gravity', ['الجاذبية والأقمار الصناعية', 'Gravitation and satellites', '万有引力与卫星'], ['F=G\\frac{Mm}{r^2}', 'v=\\sqrt{\\frac{GM}{r}}'], /satellite|gravity|orbit|planet|万有引力|卫星|行星/i,
    ['قمر صناعي أو كوكب أو تغيّر البعد عن الأرض.', 'A satellite, a planet, or a changing distance from Earth.', '卫星、行星或距离变化。'],
    ['الظن أن القمر الأبعد أسرع.', 'Thinking a farther satellite moves faster.', '以为轨道越高速度越大。'],
    ['كلما زاد البعد قلّت السرعة وزاد زمن الدورة.', 'The farther out, the slower it moves and the longer the period.', '轨道越高，速度越小，周期越大。'], { pre: ['p-circ.centripetal'] });
  C('p-circ', 'basic', ['السرعة الخطية والزاوية والزمن الدوري', 'Linear speed, angular speed, period', '线速度、角速度与周期'], ['v=\\omega r', '\\omega=\\frac{2\\pi}{T}'], null,
    ['معطيات من بين: نصف القطر والسرعة والدورة والسرعة الزاوية.', 'Given some of: radius, speed, period, angular speed.', '已知半径、线速度、周期、角速度中的几个。'],
    ['نسيان تحويل السنتيمتر إلى متر.', 'Forgetting to convert centimetres to metres.', '忘记把厘米化为米。'],
    ['v=ωr مباشرة؛ لا تحتاج π إلا إذا ذُكرت الدورة.', 'Use v=ωr directly; π is needed only when a period is given.', '直接用 v=ωr，只有给出周期才需要 π。'], { last: 1 });
  C('p-mom', 'impulse', ['الدفع وتغيّر كمية الحركة', 'Impulse and change of momentum', '冲量与动量定理'], ['I=Ft', 'F\\Delta t=mv_2-mv_1'], /impulse|rebound|average force|wall|0–1|冲量|平均.*力/i,
    ['قوة تؤثر زمنًا معلومًا، أو كرة ترتد عن جدار.', 'A force acting for a known time, or a ball bouncing off a wall.', '已知作用时间的力，或小球撞墙反弹。'],
    ['طرح السرعتين عند الارتداد بدل جمعهما.', 'Subtracting the speeds in a rebound instead of adding them.', '反弹时把两速率相减，而应相加。'],
    ['اختر اتجاهًا موجبًا؛ سرعة الارتداد سالبة فيصير التغير مجموعًا.', 'Choose a positive direction; the rebound velocity is negative, so the change becomes a sum.', '先规定正方向，反弹速度为负，变化量变成相加。']);
  C('p-mom', 'conserve', ['حفظ كمية الحركة والتصادم', 'Conservation of momentum, collisions', '动量守恒与碰撞'], ['m_1v_1+m_2v_2=m_1v_1\'+m_2v_2\'', 'v=\\frac{m_1v_1}{m_1+m_2}'], /collide|jumps onto|couples|hits|together|common speed|skateboard|released from rest on|positively charged particles|explod|total momentum|碰撞|动量守恒|共同速度/i,
    ['جسمان يتصادمان أو يلتحمان أو يتدافعان على سطح أملس.', 'Two bodies collide, stick or push apart on a smooth surface.', '光滑面上两物体碰撞、粘合或推开。'],
    ['افتراض حفظ الطاقة الحركية في التصادم الملتحم.', 'Assuming kinetic energy is conserved when the bodies stick.', '粘合碰撞时误以为动能守恒。'],
    ['عند الالتحام: كمية الحركة الأولى ÷ مجموع الكتلتين.', 'When they stick: initial momentum divided by total mass.', '粘在一起时：初动量除以总质量。'], { pre: ['p-mom.basic'] });
  C('p-mom', 'basic', ['كمية الحركة وعلاقتها بالطاقة', 'Momentum and its link to energy', '动量及其与动能的关系'], ['p=mv', 'E_k=\\frac{p^2}{2m}'], null,
    ['كتلة وسرعة والمطلوب كمية الحركة أو الطاقة.', 'A mass and a speed, asked for momentum or energy.', '已知质量和速度，求动量或动能。'],
    ['نسيان أن كمية الحركة متجهة.', 'Forgetting that momentum is a vector.', '忘记动量是矢量。'],
    ['للانتقال بينهما: E = p²/2m دون إيجاد السرعة.', 'To move between them use E=p²/2m without finding the speed.', '两者互换用 E=p²/2m，不必求速度。'], { last: 1 });
  C('p-energy', 'power', ['القدرة', 'Power', '功率'], ['P=\\frac{W}{t}', 'P=Fv'], /power|kW|\bwatt|功率/i,
    ['كلمة قدرة أو كيلوواط، أو سيارة تسير بسرعة ثابتة.', 'The word power or kW, or a car at steady speed.', '出现功率、千瓦或汽车匀速行驶。'],
    ['استخدام السرعة المتوسطة عند طلب القدرة اللحظية.', 'Using average speed when instantaneous power is asked.', '求瞬时功率时用了平均速度。'],
    ['عند السرعة القصوى الثابتة: المقاومة = القدرة ÷ السرعة.', 'At steady maximum speed, resistance = power ÷ speed.', '匀速最大速度时，阻力等于功率除以速度。']);
  C('p-energy', 'spring', ['الطاقة مع النابض', 'Energy with a spring', '弹簧与机械能'], 'E_k+E_p+E_{el}=\\text{const}', /spring|弹簧/i,
    ['جسم يسقط على نابض أو يدفعه نابض.', 'A body falling onto a spring or pushed by one.', '物体落在弹簧上或被弹簧弹出。'],
    ['جعل السرعة القصوى لحظة لمس النابض.', 'Placing maximum speed at first contact with the spring.', '以为刚接触弹簧时速度最大。'],
    ['السرعة القصوى حيث تتساوى قوة النابض مع الوزن.', 'Maximum speed is where the spring force equals the weight.', '弹力等于重力时速度最大。'], { pre: ['p-energy.conserve', 'p-force.spring'] });
  C('p-energy', 'potential', ['طاقة الوضع وشغل الجاذبية', 'Potential energy and the work of gravity', '重力势能与重力做功'], ['E_p=mgh', 'W_G=-\\Delta E_p'], /gravitational (?:PE|potential)|potential energy|gravity does|重力势能|重力做功/i,
    ['تغيّر الارتفاع والمطلوب تغير طاقة الوضع.', 'A height change, asked for the change in potential energy.', '高度变化，求重力势能的变化。'],
    ['عكس الإشارة: عند النزول تقل طاقة الوضع والجاذبية تبذل شغلًا موجبًا.', 'Getting the sign wrong: going down lowers PE while gravity does positive work.', '符号弄反：下降时势能减小，重力做正功。'],
    ['انظر إلى الارتفاعين فقط؛ المسار لا يهم، والعودة للنقطة نفسها ← صفر.', 'Only the two heights matter; returning to the same level gives zero.', '只看始末高度，回到原处变化为零。']);
  C('p-energy', 'theorem', ['مبرهنة الشغل والطاقة الحركية', 'Work–energy theorem', '动能定理'], 'W_{net}=\\frac{1}{2}mv_2^2-\\frac{1}{2}mv_1^2', /kinetic|KE\b|speed after|final speed|bullet|speeds from|from rest|speed at|constant air resistance|slides|动能|末速度/i,
    ['قوة ومسافة وسرعة، ولا يُذكر الزمن.', 'A force, a distance and a speed, with no time mentioned.', '有力、位移和速度，但没有时间。'],
    ['نسيان شغل الاحتكاك السالب.', 'Leaving out the negative work of friction.', '漏掉摩擦力做的负功。'],
    ['لا زمن في السؤال ← استخدم الطاقة لا قوانين الحركة.', 'No time in the question means use energy, not the motion equations.', '题中没有时间就用动能定理，不用运动学公式。'], { pre: ['p-energy.work'] });
  C('p-energy', 'conserve', ['حفظ الطاقة الميكانيكية', 'Conservation of mechanical energy', '机械能守恒'], 'mgh_1+\\frac{1}{2}mv_1^2=mgh_2+\\frac{1}{2}mv_2^2', /thrown|free fall|falls freely|mechanical energy|pulley|waterfall|no air|机械能|守恒/i,
    ['لا احتكاك ولا مقاومة، والجسم يصعد أو ينزل.', 'No friction or resistance, and the body goes up or down.', '无摩擦和阻力，物体上升或下降。'],
    ['تطبيقه مع وجود احتكاك.', 'Using it when there is friction.', '有摩擦时仍使用机械能守恒。'],
    ['اختر أدنى نقطة صفرًا للارتفاع فتختفي أغلب الحدود.', 'Take the lowest point as zero height; most terms vanish.', '取最低点为零势能面，多数项消失。'], { pre: ['p-energy.potential'] });
  C('p-energy', 'work', ['الشغل الذي تبذله قوة', 'Work done by a force', '功'], 'W=Fs\\cos\\theta', null,
    ['قوة ومسافة، وربما زاوية بينهما.', 'A force and a distance, perhaps with an angle.', '已知力和位移，可能有夹角。'],
    ['طرح الاحتكاك عند سؤال «شغل قوة السحب» وحدها.', 'Subtracting friction when only the pull’s work is asked.', '只问拉力做功时却减去了摩擦。'],
    ['حدّد أولًا: شغل أي قوة؟ ثم اضربها في المسافة وجيب تمام الزاوية.', 'First ask: the work of which force? Then multiply by distance and cosine.', '先看清是哪个力做功，再乘位移和余弦。'], { last: 1 });
  C('p-geo', 'total', ['الانعكاس الكلي والزاوية الحرجة', 'Total internal reflection', '全反射与临界角'], '\\sin C=\\frac{1}{n}', /total|critical|denser|全反射|临界/i,
    ['الضوء ينتقل من وسط أكثف إلى أقل كثافة.', 'Light goes from a denser to a rarer medium.', '光从光密介质射向光疏介质。'],
    ['توقع الانعكاس الكلي من الهواء إلى الماء.', 'Expecting total reflection from air into water.', '以为从空气进入水也能全反射。'],
    ['شرطان معًا: من الأكثف إلى الأقل، وزاوية السقوط ≥ الحرجة.', 'Two conditions: denser to rarer, and incidence at least the critical angle.', '两个条件：由密到疏，且入射角不小于临界角。'], { pre: ['p-geo.refract'] });
  C('p-geo', 'reflect', ['انعكاس الضوء', 'Reflection of light', '光的反射'], 'i=i\'', /mirror|reflected ray|angle of reflection|反射角|平面镜/i,
    ['مرآة أو سؤال عن زاوية الانعكاس.', 'A mirror, or a question about the angle of reflection.', '平面镜或问反射角。'],
    ['قياس الزاوية من سطح المرآة بدل العمودي عليه.', 'Measuring from the mirror surface instead of the normal.', '从镜面量角而不是从法线。'],
    ['ارسم العمودي أولًا؛ الزاوية مع السطح ٣٠° تعني زاوية سقوط ٦٠°.', 'Draw the normal first; 30° to the surface is 60° of incidence.', '先画法线；与镜面成 30° 即入射角 60°。']);
  C('p-geo', 'lens', ['العدسات وتكوّن الصور', 'Lenses and images', '透镜成像'], '\\frac{1}{f}=\\frac{1}{u}+\\frac{1}{v}', /lens|image|focal|透镜|成像|焦距/i,
    ['عدسة وبعد بؤري وبعد الجسم أو صفات الصورة.', 'A lens with a focal length, an object distance or an image description.', '透镜、焦距、物距或成像性质。'],
    ['الخلط بين حالتي f و2f.', 'Mixing up the cases at f and 2f.', '混淆一倍焦距与二倍焦距的情况。'],
    ['أبعد من 2f ← صورة أصغر؛ بين f و2f ← أكبر؛ أقرب من f ← خيالية مكبّرة.', 'Beyond 2f smaller; between f and 2f larger; inside f virtual and magnified.', '大于 2f 缩小；f 与 2f 之间放大；小于 f 为放大虚像。']);
  C('p-geo', 'refract', ['انكسار الضوء وقانون سنيل', 'Refraction and Snell’s law', '光的折射'], ['n=\\frac{\\sin i}{\\sin r}', 'v=\\frac{c}{n}'], null,
    ['ضوء ينتقل بين وسطين، مع زاويتين أو معامل انكسار.', 'Light crossing between two media, with two angles or a refractive index.', '光在两种介质间传播，给出角或折射率。'],
    ['وضع زاوية الوسط مكان زاوية الهواء في البسط.', 'Putting the angle in the medium on top instead of the angle in air.', '把介质中的角放到分子上。'],
    ['زاوية الهواء هي الأكبر دائمًا، ومعامل الانكسار أكبر من ١.', 'The angle in air is always the larger one, and n is above 1.', '空气中的角总是较大，折射率总大于 1。'], { last: 1 });
  C('p-wave', 'shm', ['الحركة التوافقية البسيطة', 'Simple harmonic motion', '简谐运动'], ['F=-kx', 'T=2\\pi\\sqrt{\\frac{l}{g}}'], /oscillat|SHM|pendulum|equilibrium position|harmonic motion|vibration graph|振子|简谐运动|单摆|平衡位置/i,
    ['نابض أو بندول يهتز حول موضع اتزان.', 'A spring or pendulum vibrating about an equilibrium position.', '弹簧振子或单摆在平衡位置附近振动。'],
    ['جعل السرعة القصوى عند الطرفين.', 'Putting the maximum speed at the ends.', '以为在两端速度最大。'],
    ['في الوسط: السرعة أكبر ما يمكن والتسارع صفر؛ وعند الطرفين العكس.', 'At the centre speed is greatest and acceleration zero; at the ends the opposite.', '平衡位置速度最大、加速度为零；两端相反。']);
  C('p-wave', 'waveform', ['قراءة شكل الموجة واتجاهها', 'Reading a waveform', '波形图与传播方向'], '\\Delta x=v\\Delta t', /waveform|solid line|dashed|travels along|interference|diffraction|波形|实线|干涉|衍射/i,
    ['رسم موجة في لحظة أو لحظتين.', 'A snapshot of a wave at one or two instants.', '给出某一时刻或两时刻的波形图。'],
    ['الظن أن جسيمات الوسط تنتقل مع الموجة.', 'Thinking the particles travel along with the wave.', '以为质点随波迁移。'],
    ['الجسيم يهتز في مكانه، والذي ينتقل هو الشكل.', 'Each particle vibrates in place; only the shape moves.', '质点只在原处振动，传播的是波形。'], { pre: ['p-wave.speed'] });
  C('p-wave', 'speed', ['سرعة الموجة والتردد والطول الموجي', 'Wave speed, frequency, wavelength', '波速、频率与波长'], ['v=\\lambda f', 'f=\\frac{1}{T}'], null,
    ['اثنتان من: السرعة والتردد والطول الموجي.', 'Two of: speed, frequency, wavelength.', '已知波速、频率、波长中的两个。'],
    ['ضرب السرعة في التردد بدل القسمة.', 'Multiplying speed by frequency instead of dividing.', '求波长时把波速和频率相乘。'],
    ['التردد يحدده المصدر ولا يتغير بين الأوساط.', 'Frequency comes from the source and does not change between media.', '频率由波源决定，换介质不变。'], { last: 1 });
  C('p-estat', 'touch', ['تلامس الكرات وحفظ الشحنة', 'Touching spheres and charge conservation', '接触起电与电荷守恒'], 'Q\'=\\frac{Q_1+Q_2}{2}', /touch|contact|rubb|friction, their|identical (?:conduct|metal|sphere|small|neutral)|neutral conductor|接触|摩擦起电|丝绸/i,
    ['كرتان متماثلتان تتلامسان ثم تنفصلان، أو شحن بالدلك.', 'Identical spheres touch and separate, or objects are charged by rubbing.', '相同金属球接触后分开，或摩擦起电。'],
    ['جمع الشحنتين مع إهمال إشارة السالبة.', 'Adding the charges while ignoring the negative sign.', '相加时忽略负号。'],
    ['اجمع الشحنتين بإشارتيهما ثم اقسم على ٢؛ ونسبة القوتين نسبة حاصلي الضرب.', 'Add with signs, halve, then compare products for the force ratio.', '带符号相加除以 2，再比较电荷量乘积得力之比。'], { pre: ['p-estat.coulomb'] });
  C('p-estat', 'work', ['الجهد وشغل القوة الكهربائية', 'Potential and electric work', '电势差与电场力做功'], ['W=qU', 'U_{AB}=\\varphi_A-\\varphi_B', 'U=Ed'], /U_\{AB\}|potential|does \$|J\}|electric force does|电势|做功|voltage|V\}/i,
    ['شحنة تنتقل بين نقطتين، مع فرق جهد أو شغل.', 'A charge moves between two points, with a voltage or work.', '电荷在两点间移动，涉及电势差或功。'],
    ['إهمال إشارة الشحنة أو الشغل عند إيجاد فرق الجهد.', 'Dropping the sign of the charge or the work.', '求电势差时漏掉电荷或功的正负号。'],
    ['عوّض بكل الإشارات كما هي في U=W/q.', 'Substitute every sign exactly as given in U=W/q.', '把正负号原样代入 U=W/q。'], { pre: ['p-estat.field'] });
  C('p-estat', 'lines', ['خطوط المجال الكهربائي', 'Electric field lines', '电场线'], 'E_{\\text{dense}}>E_{\\text{sparse}}', /field lines|denser|electric field, which|statement about (?:the |electric )?f|along the electric|电场线/i,
    ['رسم لخطوط المجال أو مقارنة نقطتين.', 'A drawing of field lines, or a comparison of two points.', '给出电场线图或比较两点。'],
    ['الظن أن الشحنة تسير دائمًا على خط المجال.', 'Thinking a charge always moves along a field line.', '以为电荷一定沿电场线运动。'],
    ['خطوط أقرب ← مجال أقوى؛ والجهد يقل مع اتجاه الخط.', 'Closer lines mean a stronger field; potential falls along the line.', '线越密场越强；沿电场线电势降低。']);
  C('p-estat', 'motion', ['اتزان الشحنة وحركتها في المجال', 'Balance and motion of a charge in a field', '带电体的平衡与运动'], ['qE=mg', 'a=\\frac{qE}{m}'], /hangs|oil drop|plates|thread|particles a, b|released|vertically|平衡|油滴|悬挂|极板/i,
    ['كرة مشحونة معلّقة أو قطرة زيت بين لوحين.', 'A charged ball on a thread or an oil drop between plates.', '悬挂的带电小球或两极板间的油滴。'],
    ['إهمال الوزن حيث يجب احتسابه.', 'Ignoring the weight when it matters.', '该考虑重力时忽略了重力。'],
    ['ارسم القوى: الوزن والكهربائية والشد، ثم اكتب شرط الاتزان.', 'Draw weight, electric force and tension, then write the balance.', '画出重力、电场力、拉力，再列平衡方程。'], { pre: ['p-force.balance', 'p-estat.field'] });
  C('p-estat', 'field', ['شدة المجال الكهربائي', 'Electric field strength', '电场强度'], ['E=\\frac{F}{q}', 'E=k\\frac{Q}{r^2}'], /field|test charge|N\/C|E_A|场强|电场强度|E=/i,
    ['المجال عند نقطة من شحنة أو شحنتين.', 'The field at a point due to one or two charges.', '求点电荷在某点产生的场强。'],
    ['الظن أن المجال يعتمد على شحنة الاختبار.', 'Thinking the field depends on the test charge.', '以为场强与试探电荷有关。'],
    ['في المنتصف بين شحنتين مختلفتين يتضاعف المجال، وبين متماثلتين يتلاشى.', 'Midway between opposite charges the fields add; between equal like charges they cancel.', '等量异种电荷中点场强相加，等量同种中点抵消。'], { pre: ['p-estat.coulomb'] });
  C('p-estat', 'coulomb', ['قانون كولوم', 'Coulomb’s law', '库仑定律'], 'F=k\\frac{q_1q_2}{r^2}', null,
    ['شحنتان بينهما مسافة، ويتغير مقدار إحداهما أو المسافة.', 'Two charges at a distance, with a charge or the distance changed.', '两电荷相距一定距离，改变电荷量或距离。'],
    ['نسيان تربيع المسافة.', 'Forgetting to square the distance.', '忘记距离要平方。'],
    ['استخدم النسب: ضعف المسافة ← ربع القوة، ضعف الشحنة ← ضعف القوة.', 'Use ratios: double the distance gives a quarter, double a charge gives double.', '用比例：距离加倍力变为四分之一，电荷加倍力加倍。'], { last: 1 });
  C('p-circuit', 'emf', ['المقاومة الداخلية والقوة الدافعة', 'Internal resistance and emf', '电动势与内阻'], ['E=I(R+r)', 'U=E-Ir'], /internal|open.circuit|emf|terminal|内阻|电动势|路端/i,
    ['بطارية لها مقاومة داخلية، أو قراءتان بفتح الدائرة وإغلاقها.', 'A battery with internal resistance, or readings with the switch open and closed.', '电池有内阻，或给出开路与闭路电压。'],
    ['إهمال المقاومة الداخلية عند حساب التيار.', 'Ignoring the internal resistance when finding the current.', '求电流时忽略内阻。'],
    ['الجهد والدائرة مفتوحة = القوة الدافعة؛ والنقص عند الإغلاق = Ir.', 'Open-circuit voltage is the emf; the drop on closing is Ir.', '开路电压等于电动势，闭合后的降低量等于 Ir。'], { pre: ['p-circuit.combine'] });
  C('p-circuit', 'motor', ['المحرّك والحرارة', 'Motors and heating', '电动机与焦耳热'], ['P=UI', 'P_{heat}=I^2R'], /motor|heating|winding|电动机|发热|热功率/i,
    ['محرك له مقاومة وجهد وتيار.', 'A motor with a resistance, voltage and current.', '给出电动机的内阻、电压与电流。'],
    ['حساب الحرارة بـ U²/R؛ وهذا لا يصح للمحرك.', 'Computing heat with U²/R, which is wrong for a motor.', '用 U²/R 求热功率，对电动机不成立。'],
    ['الحرارة I²R دائمًا، والكلية UI، والفرق شغل ميكانيكي.', 'Heat is always I²R, total is UI, the difference is mechanical.', '热功率总是 I²R，总功率 UI，差值为机械功率。'], { pre: ['p-circuit.power'] });
  C('p-circuit', 'power', ['القدرة الكهربائية', 'Electric power', '电功率'], ['P=UI=I^2R=\\frac{U^2}{R}'], /power|bulb|LED|energy|电功率|灯泡/i,
    ['كلمة قدرة أو مصباح مع جهد أو مقاومة.', 'Power or a bulb with a voltage or resistance.', '涉及功率或灯泡，给出电压或电阻。'],
    ['اختيار الصيغة الخطأ عند المقارنة بين التوازي والتوالي.', 'Choosing the wrong form when comparing series and parallel.', '比较串并联时选错公式。'],
    ['على التوازي (جهد واحد) استخدم U²/R، وعلى التوالي (تيار واحد) استخدم I²R.', 'In parallel use U²/R, in series use I²R.', '并联用 U²/R，串联用 I²R。']);
  C('p-circuit', 'material', ['المقاومية والتيار والشحنة', 'Resistivity, current and charge', '电阻定律与电流'], ['R=\\rho\\frac{l}{S}', 'I=\\frac{q}{t}'], /wire|folded|charge|q\$?–|slope|resistivity|copper|电阻率|导线|电荷量/i,
    ['سلك يُطوى أو يُشد، أو شحنة تمر في زمن.', 'A wire folded or stretched, or a charge passing in a time.', '导线对折或拉长，或某时间内通过的电荷量。'],
    ['عند الطي ينسى تضاعف المساحة مع نصف الطول.', 'When folding, forgetting that the area doubles while the length halves.', '对折时忘记长度减半且面积加倍。'],
    ['طي السلك نصفين ← ربع المقاومة؛ شدّه إلى الضعف ← أربعة أضعاف.', 'Folding in half gives a quarter; stretching to double gives four times.', '对折变为四分之一，拉长一倍变为四倍。']);
  C('p-circuit', 'combine', ['توصيل المقاومات وتوزّع التيار', 'Resistors in series and parallel', '电阻的串并联'], ['\\frac{1}{R}=\\frac{1}{R_1}+\\frac{1}{R_2}', '\\frac{I_1}{I_2}=\\frac{R_2}{R_1}'], null,
    ['مقاومتان أو أكثر والمطلوب المكافئة أو نسبة التيارين.', 'Two or more resistors, asked for the equivalent or the current ratio.', '两个以上电阻，求总电阻或电流比。'],
    ['جعل نسبة التيارين كنسبة المقاومتين؛ وهي معكوسة على التوازي.', 'Making the current ratio equal the resistance ratio; in parallel it is inverted.', '并联时把电流比当成电阻比，其实相反。'],
    ['مكافئة التوازي أصغر من أصغر مقاومة؛ استبعد ما يخالف ذلك.', 'The parallel value is less than the smallest resistor; rule out the rest.', '并联总电阻小于最小的电阻，可据此排除。'], { last: 1 });
  C('p-gas', 'graph', ['رسوم الغاز المثالي', 'Ideal-gas graphs', '气体状态图像'], '\\frac{pV}{T}=C', /graph|path|diagram|shown|图像/i,
    ['رسم بين الضغط أو الحجم أو الحرارة.', 'A graph of pressure, volume or temperature.', '压强、体积、温度之间的图像。'],
    ['اعتبار أي خط مستقيم ثابت الحجم وإن لم يمر بالأصل.', 'Taking any straight p–T line as constant volume even if it misses the origin.', '把不过原点的直线也当成等容线。'],
    ['خط p–T يمر بالأصل ← الحجم ثابت.', 'A p–T line through the origin means constant volume.', 'p–T 图中过原点的直线表示等容。'], { pre: ['p-gas.state'] });
  C('p-gas', 'iso', ['العمليات عند ثبوت كمية', 'Processes with one quantity constant', '等温、等压、等容变化'], ['p_1V_1=p_2V_2', '\\frac{V_1}{T_1}=\\frac{V_2}{T_2}', '\\frac{p_1}{T_1}=\\frac{p_2}{T_2}'], /constant|isochoric|isobaric|isothermal|°C|等温|等压|等容/i,
    ['عبارة «عند ثبوت درجة الحرارة» أو الضغط أو الحجم.', 'The words “at constant temperature”, pressure or volume.', '出现“温度不变”“压强不变”或“体积不变”。'],
    ['التعويض بدرجة مئوية بدل كلفن.', 'Using Celsius instead of kelvin.', '代入摄氏度而不是热力学温度。'],
    ['أضف ٢٧٣ أولًا؛ من ٢٧ إلى ٥٤ مئوية ليست ضعفًا.', 'Add 273 first; 27 °C to 54 °C is not a doubling.', '先加 273；27℃ 到 54℃ 并不是加倍。']);
  C('p-gas', 'state', ['معادلة الحالة للغاز المثالي', 'Ideal-gas equation of state', '理想气体状态方程'], '\\frac{p_1V_1}{T_1}=\\frac{p_2V_2}{T_2}', null,
    ['كمية غاز ثابتة يتغير فيها أكثر من عامل.', 'A fixed amount of gas in which more than one quantity changes.', '一定质量气体，多个量同时变化。'],
    ['نسيان أن الزيادة ٥٠٪ تعني الضرب في ١٫٥.', 'Forgetting that a 50% increase means times 1.5.', '忘记增加 50% 就是乘 1.5。'],
    ['استخدم النسب: الضغط الجديد = القديم × نسبة الحرارة ÷ نسبة الحجم.', 'Use ratios: new pressure = old × temperature ratio ÷ volume ratio.', '用比例：新压强 = 原压强 × 温度比 ÷ 体积比。'], { last: 1 });
  C('p-induct', 'lenz', ['قانون لنز واتجاه التيار المستحث', 'Lenz’s law and induced current', '楞次定律与感应电流'], '\\Phi\\uparrow\\Rightarrow B_{ind}\\text{ opposes}', /Lenz|direction|deflect|always|iron ring|楞次|方向|偏转/i,
    ['يُسأل متى ينشأ التيار أو ما اتجاهه.', 'When a current appears, or its direction, is asked.', '问何时产生感应电流或其方向。'],
    ['الظن أن وجود المجال وحده يكفي؛ يلزم تغيّر التدفق.', 'Thinking a field alone is enough; the flux must change.', '以为有磁场就有感应电流，其实磁通量必须变化。'],
    ['المستحث يعاكس التغيّر لا المجال نفسه.', 'The induced field opposes the change, not the field itself.', '感应电流阻碍的是变化，不是磁场本身。'], { pre: ['p-mag.flux'] });
  C('p-induct', 'rod', ['قضيب يتحرك على سكتين', 'Rod sliding on rails', '导体棒切割磁感线'], ['E=BLv', 'I=\\frac{BLv}{R}'], /rod|rails|bar|square coil \(side|切割|导体棒|导轨/i,
    ['قضيب أو إطار يتحرك داخل مجال مغناطيسي.', 'A rod or frame moving through a magnetic field.', '导体棒或线框在磁场中运动。'],
    ['نسيان أن السرعة المنتظمة تعني تساوي قوة السحب والمغناطيسية.', 'Forgetting that uniform motion means the pull equals the magnetic force.', '忘记匀速时拉力等于安培力。'],
    ['اكتب السلسلة: E=BLv ثم I=E/R ثم F=BIL.', 'Write the chain: E=BLv, I=E/R, F=BIL.', '依次写：E=BLv，I=E/R，F=BIL。'], { pre: ['p-mag.ampere'] });
  C('p-induct', 'ac', ['التيار المتردد والمحوّل', 'Alternating current and transformers', '交变电流与变压器'], ['\\frac{U_1}{U_2}=\\frac{n_1}{n_2}', 'U=\\frac{U_m}{\\sqrt 2}'], /transformer|alternating|effective|rms|变压器|交变|有效值/i,
    ['محوّل بعدد لفات، أو قيمة عظمى وفعالة.', 'A transformer with turns, or peak and effective values.', '变压器匝数，或最大值与有效值。'],
    ['جعل نسبة التيارين كنسبة الجهدين؛ وهي معكوسة.', 'Making the current ratio equal the voltage ratio; it is inverted.', '把电流比当成电压比，其实相反。'],
    ['الجهد مع اللفات طرديًا، والتيار عكسيًا.', 'Voltage follows the turns; current goes the opposite way.', '电压与匝数成正比，电流与匝数成反比。']);
  C('p-induct', 'faraday', ['قانون فاراداي', 'Faraday’s law', '法拉第电磁感应定律'], 'E=n\\frac{\\Delta\\Phi}{\\Delta t}', null,
    ['عدد لفات وتغيّر تدفق في زمن.', 'A number of turns and a flux change in a time.', '给出匝数和一定时间内磁通量的变化。'],
    ['استخدام التدفق النهائي بدل التغير فيه.', 'Using the final flux instead of its change.', '代入末磁通量而不是变化量。'],
    ['اطرح التدفقين ثم اقسم على الزمن ثم اضرب في اللفات.', 'Subtract the fluxes, divide by time, multiply by turns.', '先求磁通量差，除以时间，再乘匝数。'], { last: 1, pre: ['p-mag.flux'] });
  C('p-first', 'law', ['القانون الأول للديناميكا الحرارية', 'First law of thermodynamics', '热力学第一定律'], '\\Delta U=Q+W', null,
    ['غاز يمتص حرارة أو يُبذل عليه شغل.', 'A gas absorbs heat or has work done on it.', '气体吸放热或外界对其做功。'],
    ['إشارة الشغل: التمدد يعني أن الغاز يبذل شغلًا فيكون W سالبًا.', 'The sign of work: expansion means the gas does work, so W is negative.', '功的符号：膨胀时气体对外做功，W 为负。'],
    ['الطاقة الداخلية للغاز المثالي تتبع درجة الحرارة وحدها.', 'For an ideal gas, internal energy follows temperature alone.', '理想气体内能只由温度决定。'], { last: 1, pre: ['p-gas.iso'] });
  C('p-kinetic', 'molecular', ['نظرية الجزيئات والحركة البراونية', 'Kinetic theory of matter', '分子动理论'], 'N=nN_A', null,
    ['سؤال عن حركة الجزيئات أو القوى بينها أو الانتشار.', 'A question on molecular motion, forces between molecules, or diffusion.', '关于分子运动、分子力或扩散。'],
    ['اعتبار الحركة البراونية حركة الجزيئات نفسها.', 'Taking Brownian motion to be the motion of the molecules themselves.', '把布朗运动当成分子本身的运动。'],
    ['ما نراه جسيمات معلّقة تدفعها جزيئات لا نراها.', 'What we see are suspended particles pushed by molecules we cannot see.', '看到的是悬浮微粒，被看不见的分子撞击。'], { last: 1 });
  C('p-phys', 'wave-optics', ['تداخل الضوء وحيوده واستقطابه', 'Interference, diffraction, polarisation', '光的干涉、衍射与偏振'], '\\Delta x=\\frac{L}{d}\\lambda', null,
    ['شقان وهدب مضيئة ومظلمة، أو ألوان على غشاء رقيق.', 'Two slits with bright and dark fringes, or colours on a thin film.', '双缝条纹，或薄膜上的彩色。'],
    ['الظن أن زيادة المسافة بين الشقين تباعد الهدب.', 'Thinking a wider slit separation spreads the fringes.', '以为双缝间距越大条纹越宽。'],
    ['الأحمر أطول موجة فهدبه أعرض من الأزرق.', 'Red has the longest wavelength, so its fringes are wider than blue.', '红光波长最长，条纹比蓝光宽。'], { last: 1, pre: ['p-wave.speed'] });
  C('p-photo', 'photoelectric', ['التأثير الكهروضوئي', 'Photoelectric effect', '光电效应'], ['E=h\\nu', 'E_k=h\\nu-W_0'], null,
    ['ضوء يسقط على معدن فتخرج إلكترونات.', 'Light on a metal ejects electrons.', '光照射金属逸出电子。'],
    ['الظن أن زيادة الشدة تزيد طاقة الإلكترون.', 'Thinking a brighter light gives each electron more energy.', '以为光越强，光电子动能越大。'],
    ['التردد يحدد الطاقة، والشدة تحدد العدد.', 'Frequency sets the energy, intensity sets the number.', '频率决定动能，光强决定数目。'], { last: 1 });
  C('p-atom', 'levels', ['مستويات الطاقة والتحلل النووي', 'Energy levels and nuclear decay', '能级与原子核'], ['h\\nu=E_m-E_n', 'N=N_0(\\frac{1}{2})^{t/T}'], null,
    ['انتقال إلكترون بين مستويات، أو نواة تتحلل بنصف عمر.', 'An electron moving between levels, or a nucleus decaying with a half-life.', '电子在能级间跃迁，或原子核衰变与半衰期。'],
    ['طرح المتبقي من نصف العمر بدل ضربه في النصف كل مرة.', 'Subtracting instead of halving at each half-life.', '每个半衰期应减半，却做了减法。'],
    ['بعد n أنصاف أعمار يتبقى نصفٌ أُس n.', 'After n half-lives, one half to the power n remains.', '经过 n 个半衰期剩下二分之一的 n 次方。'], { last: 1 });
};
