/* Extra key ideas for the physics lessons — so that every idea used in the workbook questions
   (units 6–12 + work & energy) is explained in the lesson itself. Trilingual. */
(function () {
  const L = window.LESSONS = window.LESSONS || {};
  const T = (ar, en, zh) => ({ ar, en, zh });
  function add(id, items, formulas) {
    const c = L[id]; if (!c) return;
    c.ki = c.ki || { ar: [], en: [], zh: [] };
    items.forEach(x => { ['ar', 'en', 'zh'].forEach(k => { (c.ki[k] = c.ki[k] || []).push(x[k]); }); });
    if (formulas) { c.f = c.f || []; formulas.forEach(f => { if (!c.f.some(g => g.m === f.m)) c.f.push(f); }); }
  }

  add('p-energy', [
    T('مبرهنة الشغل والطاقة: الشغل الكلي = التغير في الطاقة الحركية. لجسم يبدأ من السكون بقوة ثابتة: $E_k=Fs$.', 'Work–energy theorem: net work = change in kinetic energy. From rest under a constant force: $E_k=Fs$.', '动能定理：合外力做功等于动能变化；由静止开始 $E_k=Fs$。'),
    T('على مستوى أملس أو في السقوط الحر تُحفظ الطاقة الميكانيكية: الجسم الهابط ارتفاعًا $h$ من السكون يكتسب $E_k=mgh$.', 'On a smooth incline or in free fall mechanical energy is conserved: falling $h$ from rest gives $E_k=mgh$.', '光滑斜面或自由落体机械能守恒，$E_k=mgh$。')
  ], [{ m: 'W=\\Delta E_k' }]);

  add('p-estat', [
    T('المسافة تؤثر بالمربع: مضاعفة البعد تجعل القوة والمجال ربع ما كانا.', 'Distance enters squared: doubling $r$ makes force and field one quarter.', '距离加倍，力和场强变为 $\\frac{1}{4}$。'),
    T('اتجاه $E$ هو اتجاه القوة على الشحنة الموجبة؛ الشحنة السالبة تُدفع عكسه. و$E$ لا تعتمد على شحنة الاختبار.', '$E$ points along the force on a positive charge; a negative charge is pushed the other way. $E$ does not depend on the test charge.', '场强方向为正电荷受力方向，与试探电荷无关。'),
    T('بين شحنتين من النوع نفسه يتعاكس المجالان فنطرح، وبين شحنتين مختلفتين يتجهان معًا فنجمع.', 'Between two like charges the fields oppose (subtract); between unlike charges they add.', '两同种电荷之间场强相减，异种电荷之间相加。'),
    T('القوة المحصلة على شحنة في الوسط: ارسم اتجاه كل قوة (تجاذب أو تنافر) ثم اجمعها كمتجهات.', 'Net force on a middle charge: draw each force (attraction or repulsion) first, then add as vectors.', '中间电荷受力：先判断各力方向再矢量合成。'),
    T('طاقة الوضع $E_p=q\\varphi$ (بالإشارة)، والجهد $\\varphi=\\frac{E_p}{q}$. الشغل $W_{AB}=-\\Delta E_p=qU_{AB}$.', 'Potential energy $E_p=q\\varphi$ (with sign); potential $\\varphi=\\frac{E_p}{q}$. Work $W_{AB}=-\\Delta E_p=qU_{AB}$.', '$E_p=q\\varphi$，$W_{AB}=-\\Delta E_p=qU_{AB}$。'),
    T('الجهد يتناقص في اتجاه خطوط المجال. قرب الشحنة الموجبة: مجال أقوى وجهد أعلى. وخطوط المجال لا تتقاطع.', 'Potential falls along field lines. Near a positive charge: stronger field and higher potential. Field lines never cross.', '沿电场线电势降低；电场线不相交。'),
    T('بعد تأريض كرة تصبح شحنتها صفرًا، ثم تُطبق قاعدة التقسيم بالتساوي عند كل تلامس جديد.', 'An earthed sphere ends with zero charge; then apply equal sharing at each new contact.', '接地后电荷为零，再接触平分。')
  ], [{ m: 'E=\\frac{kQ}{r^2}' }, { m: 'E_p=q\\varphi' }, { m: 'W_{AB}=qU_{AB}=-\\Delta E_p' }]);

  add('p-circuit', [
    T('الحرارة المتولدة (قانون جول): $Q=I^2Rt$ — حوّل الدقائق إلى ثوانٍ.', 'Heat produced (Joule’s law): $Q=I^2Rt$ — convert minutes to seconds.', '焦耳定律 $Q=I^2Rt$。'),
    T('المقاومة صفة للموصل: لا تتغير بتغير الجهد أو التيار؛ تتغير بالطول والمقطع والمادة.', 'Resistance is a property of the conductor: it does not change with $U$ or $I$, only with length, cross‑section and material.', '电阻由导体本身决定，与电压电流无关。'),
    T('في التوالي: الجهد والقدرة يتوزعان بنسبة المقاومات. في التوازي: التيار والقدرة يتوزعان بعكس نسبة المقاومات.', 'Series: voltage and power divide in the ratio of the resistances. Parallel: current and power divide in the inverse ratio.', '串联分压、功率与电阻成正比；并联与电阻成反比。'),
    T('لمقارنة توصيلين بالمصدر نفسه استخدم $P=\\frac{U^2}{R}$.', 'To compare two connections on the same supply use $P=\\frac{U^2}{R}$.', '同一电源比较功率用 $P=\\frac{U^2}{R}$。')
  ], [{ m: 'Q=I^2Rt' }, { m: 'P=I^2R=\\frac{U^2}{R}' }]);

  add('p-mag', [
    T('قاعدة اليد اليسرى بالتفصيل: خطوط المجال تدخل الكف، الأصابع الأربعة في اتجاه التيار، والإبهام يعطي قوة أمبير.', 'Left‑hand rule in detail: field lines enter the palm, four fingers along the current, the thumb gives the Ampère force.', '左手定则：磁感线穿手心，四指指电流，拇指指安培力。'),
    T('سلكان متوازيان: التياران في الاتجاه نفسه يتجاذبان، والمتعاكسان يتنافران.', 'Parallel wires: same‑direction currents attract, opposite currents repel.', '同向电流相吸，反向相斥。'),
    T('خطوط المجال المغناطيسي مغلقة ولا تتقاطع؛ تقاربها يدل على الشدة ومماسها على الاتجاه. اتجاه $B$ هو اتجاه القطب الشمالي لإبرة مغناطيسية ساكنة.', 'Magnetic field lines are closed and never cross; density shows strength, the tangent shows direction. $B$ points where the N pole of a resting compass needle points.', '磁感线闭合不相交；小磁针静止时 N 极指向为磁场方向。'),
    T('$B$ صفة للمجال وحده ولا تعتمد على السلك. الوحدة: $1\\u{T}=1\\u{N/(A·m)}=1\\u{kg/(A·s^2)}=1\\u{Wb/m^2}$.', '$B$ belongs to the field alone, not to the wire. Unit: $1\\u{T}=1\\u{N/(A·m)}=1\\u{kg/(A·s^2)}=1\\u{Wb/m^2}$.', '$B$ 由磁场本身决定；$1\\u{T}=1\\u{N/(A·m)}=1\\u{Wb/m^2}$。')
  ], [{ m: 'F=BIL\\sin\\theta' }, { m: 'B=\\frac{F}{IL}' }]);

  add('p-induct', [
    T('التدفق $\\Phi=BS\\sin\\theta$ حيث $\\theta$ الزاوية بين مستوى الملف والمجال. والتغير $\\Delta\\Phi=\\Phi_2-\\Phi_1$ قد يكون سالبًا.', 'Flux $\\Phi=BS\\sin\\theta$, $\\theta$ = angle between the coil’s plane and the field. The change $\\Delta\\Phi=\\Phi_2-\\Phi_1$ can be negative.', '$\\Phi=BS\\sin\\theta$（$\\theta$ 为线圈平面与磁场夹角）。'),
    T('إذا تغير $B$ فقط: $E=nS\\frac{\\Delta B}{\\Delta t}$. وللقضيب المائل: $E=BLv\\sin\\theta$.', 'If only $B$ changes: $E=nS\\frac{\\Delta B}{\\Delta t}$. Rod moving at an angle: $E=BLv\\sin\\theta$.', '$E=nS\\frac{\\Delta B}{\\Delta t}$；$E=BLv\\sin\\theta$。'),
    T('قاعدة اليد اليمنى (المولّد): المجال يدخل الكف، الإبهام مع حركة الموصل، والأصابع الأربعة تعطي اتجاه التيار المستحث.', 'Right‑hand (generator) rule: field into the palm, thumb along the motion, four fingers give the induced current.', '右手定则：拇指指运动方向，四指指感应电流方向。'),
    T('قانون لنز بدقة: مجال التيار المستحث يقاوم «التغير» في التدفق — يعاكس المجال إذا زاد التدفق ويكون معه إذا نقص.', 'Lenz precisely: the induced field opposes the CHANGE in flux — against the field when flux grows, along it when flux falls.', '楞次定律：感应电流的磁场阻碍磁通量的变化。'),
    T('ملف يدور: عندما يكون مستواه عموديًا على المجال يكون التدفق أكبر ما يمكن والتيار صفرًا، وعندما يكون موازيًا يكون التدفق صفرًا والتيار أكبر ما يمكن.', 'Rotating coil: plane ⟂ field → flux maximum, current zero; plane ∥ field → flux zero, current maximum.', '中性面磁通量最大、电流为零。')
  ], [{ m: '\\Phi=BS\\sin\\theta' }, { m: 'E=BLv\\sin\\theta' }]);

  add('p-wave', [
    T('في الحركة التوافقية: بالابتعاد عن الاتزان تقل السرعة ويزداد التسارع، وبالاقتراب منه العكس.', 'In SHM: moving away from equilibrium speed falls and acceleration grows; moving toward it, the reverse.', '远离平衡位置速度减小、加速度增大。'),
    T('المسافة المقطوعة: في ربع دورة (من الاتزان أو الطرف) $A$، في نصف دورة $2A$، وفي دورة كاملة $4A$. الإزاحة تقاس من موضع الاتزان.', 'Path: a quarter period (from equilibrium or an extreme) covers $A$, half a period $2A$, a full period $4A$. Displacement is measured from equilibrium.', '路程：$\\frac{T}{4}$ 为 $A$，$\\frac{T}{2}$ 为 $2A$，$T$ 为 $4A$。'),
    T('سرعة الموجة يحددها الوسط، وترددها يحدده المصدر، وطولها $\\lambda=\\frac{v}{f}=vT$. جسيمات الوسط تهتز مكانها ولا تنتقل مع الموجة.', 'Wave speed is set by the medium, frequency by the source, wavelength $\\lambda=\\frac{v}{f}=vT$. Particles oscillate in place; they do not travel with the wave.', '波速由介质决定，频率由波源决定，$\\lambda=\\frac{v}{f}$，质点不随波迁移。'),
    T('في زمن $t$ تقطع الموجة $vt$، ويهتز كل جسيم $ft$ مرة.', 'In time $t$ the wave travels $vt$ and each particle makes $ft$ oscillations.', '时间 $t$ 内波传播 $vt$，质点振动 $ft$ 次。')
  ], [{ m: 'T=\\frac{1}{f}=\\frac{\\lambda}{v}' }]);

  add('p-kinetic', [
    T('درجة الحرارة مقياس لمتوسط الطاقة الحركية للجزيئات، لا لسرعة كل جزيء بمفرده.', 'Temperature measures the AVERAGE kinetic energy of the molecules, not the speed of each one.', '温度是分子平均动能的标志。'),
    T('الحركة البراونية هي حركة الجسيمات الصلبة العالقة (لا جزيئات السائل)، وتدل على حركة الجزيئات العشوائية؛ تزداد بارتفاع الحرارة وصغر الجسيمات.', 'Brownian motion is the motion of suspended solid particles (not the liquid molecules); it reveals random molecular motion and grows with temperature and smaller particles.', '布朗运动是悬浮颗粒的运动，温度越高、颗粒越小越明显。'),
    T('الانتشار (مثل انتشار الرائحة) دليل على حركة الجزيئات العشوائية. قوى التجاذب والتنافر بين الجزيئات موجودة معًا.', 'Diffusion (e.g. a smell spreading) shows random molecular motion. Intermolecular attraction and repulsion exist together.', '扩散说明分子无规则运动；分子间引力斥力同时存在。')
  ]);

  add('p-gas', [
    T('ثبات الحرارة (بويل): $pV$ ثابت. ثبات الحجم: $\\frac{p}{T}$ ثابت. ثبات الضغط: $\\frac{V}{T}$ ثابت ($T$ بالكلفن).', 'Constant temperature (Boyle): $pV$ const. Constant volume: $\\frac{p}{T}$ const. Constant pressure: $\\frac{V}{T}$ const ($T$ in kelvin).', '等温 $pV$ 不变；等容 $\\frac{p}{T}$ 不变；等压 $\\frac{V}{T}$ 不变。'),
    T('الظروف القياسية: $p_0=1\\u{atm}$، $T_0=273\\u{K}$.', 'Standard conditions: $p_0=1\\u{atm}$, $T_0=273\\u{K}$.', '标准状况 $1\\u{atm}$、$273\\u{K}$。')
  ], [{ m: 'p_1V_1=p_2V_2', l: T('حرارة ثابتة', 'constant T', '等温') }]);

  add('p-first', [
    T('إشارات $\\Delta U=Q+W$: $Q>0$ حرارة ممتصة، $W>0$ شغل مبذول على الغاز (ضغط)، $W<0$ إذا تمدد الغاز وبذل شغلًا.', 'Signs in $\\Delta U=Q+W$: $Q>0$ heat absorbed; $W>0$ work done ON the gas (compression); $W<0$ when the gas expands.', '$Q>0$ 吸热，$W>0$ 外界对气体做功。'),
    T('طرق تغيير الطاقة الداخلية: الشغل (فرك، ضغط) وانتقال الحرارة (توصيل، حمل، إشعاع).', 'Ways to change internal energy: work (rubbing, compressing) and heat transfer (conduction, convection, radiation).', '改变内能：做功和热传递（传导、对流、辐射）。'),
    T('ارتفاع الحرارة يعني زيادة الطاقة الداخلية، لكن العكس ليس دائمًا: أثناء الانصهار والغليان تزيد الطاقة والحرارة ثابتة.', 'A temperature rise means more internal energy, but not conversely: during melting or boiling energy rises at constant temperature.', '温度升高内能增加；熔化时内能增加温度不变。'),
    T('العملية الكظيمة: $Q=0$؛ ضغط الغاز يسخّنه، وتمدده يبرّده. غاز يسخن ويتمدد لا بد أنه امتص حرارة.', 'Adiabatic: $Q=0$; compression heats the gas, expansion cools it. A gas that heats up AND expands must have absorbed heat.', '绝热压缩升温；升温且膨胀一定吸热。')
  ]);

  add('p-geo', [
    T('قانون الانعكاس: الشعاعان والعمود في مستوى واحد، والشعاعان على جانبي العمود، وزاوية الانعكاس = زاوية السقوط.', 'Law of reflection: both rays and the normal are coplanar, the rays are on opposite sides, and reflection angle = incidence angle.', '反射定律：三线共面、分居两侧、反射角等于入射角。'),
    T('الزوايا تقاس من العمود: إذا صنع الشعاع زاوية $\\alpha$ مع المرآة فزاوية السقوط $90^\\circ-\\alpha$، والزاوية بين الشعاعين ضعفها. السقوط العمودي: الزوايا كلها صفر.', 'Angles are measured from the normal: a ray at $\\alpha$ to the mirror has incidence $90^\\circ-\\alpha$; the angle between the rays is twice that. Normal incidence: all angles are zero.', '角度从法线量起；垂直入射角为 0。'),
    T('معامل الانكسار $n=\\frac{\\sin i}{\\sin r}=\\frac{c}{v}$ (بلا وحدة، وأكبر من 1). عند الدخول لوسط أكثف يقترب الشعاع من العمود، وعند الخروج يبتعد.', 'Refractive index $n=\\frac{\\sin i}{\\sin r}=\\frac{c}{v}$ (no unit, > 1). Into a denser medium the ray bends toward the normal; out of it, away.', '$n=\\frac{\\sin i}{\\sin r}=\\frac{c}{v}$。'),
    T('بين وسطين: $n_1\\sin\\theta_1=n_2\\sin\\theta_2$، و«معامل A بالنسبة إلى B» يعني $\\frac{n_A}{n_B}$.', 'Between two media: $n_1\\sin\\theta_1=n_2\\sin\\theta_2$; "index of A relative to B" means $\\frac{n_A}{n_B}$.', '$n_1\\sin\\theta_1=n_2\\sin\\theta_2$。'),
    T('الانعكاس الكلي: شرطان معًا — من الأكثف إلى الأقل كثافة، وزاوية السقوط ≥ الحرجة ($\\sin C=\\frac{1}{n}$). عندها يختفي الشعاع المنكسر ويبقى قانون الانعكاس. إذا كانت زاوية السقوط أصغر من الحرجة يحدث انكسار.', 'Total internal reflection needs both: denser → less dense, and incidence ≥ critical angle ($\\sin C=\\frac{1}{n}$). The refracted ray then disappears; the law of reflection still holds. Below the critical angle the light refracts.', '全反射：光密到光疏且入射角不小于临界角，折射光消失。')
  ], [{ m: 'n=\\frac{c}{v}' }, { m: 'n_1\\sin\\theta_1=n_2\\sin\\theta_2' }]);
})();
