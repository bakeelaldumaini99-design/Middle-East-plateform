/* CSCA Academy — reading Chinese: tap any word for its pinyin, sound, Arabic and English; four reading modes for
   every question; and the page that teaches how Chinese exam questions are phrased.
   Dictionary: the academy's terms (words.js, zh_data.js) plus dict.js. A word that is not in it is shown as such,
   with the reading and meaning of its characters, never with a guessed translation. */
(function () {
  'use strict';
  const M = () => window.MEEP, FD = window.MEEP_FOUNDER, ic = n => window.ICO ? ICO(n) : '', esc = s => M().esc(s);
  const lg = () => M().prefs().lang || 'ar', T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e, N = n => M().N(n);
  const HAN = /[\u4e00-\u9fff]/;
  let DIC = null, MAX = 1, CH = {};
  function dict() {
    if (DIC) return DIC; DIC = new Map();
    MEEP_VOCAB.words().forEach(w => { if (!DIC.has(w.zh)) DIC.set(w.zh, { zh: w.zh, py: w.py, ar: w.ar, en: w.en, c: w.c, term: ['math', 'physics', 'chemistry', 'exam'].includes(w.c) }); });
    (window.ZH_DICT || []).forEach(w => { if (!DIC.has(w[0])) DIC.set(w[0], { zh: w[0], py: w[1], ar: w[2], en: w[3], c: 'my' }); });
    DIC.forEach((v, k) => { if (k.length > MAX) MAX = k.length; });
    Object.keys(window.ZH_CHAR || {}).forEach(p => { for (const c of ZH_CHAR[p]) CH[c] = p; });
    return DIC;
  }
  const chPy = w => [...w].map(c => { const d = DIC.get(c); return CH[c] || (d ? d.py : ''); }).join(' ');
  /* longest match first; a long run that is not in the dictionary stays split into single characters */
  function seg(text) {
    dict(); const out = []; let i = 0, plain = ''; const flush = () => { if (plain) { out.push({ t: plain }); plain = ''; } };
    while (i < text.length) { if (!HAN.test(text[i])) { plain += text[i++]; continue; } flush(); let n = Math.min(MAX, text.length - i); for (; n > 1; n--) if (DIC.has(text.substr(i, n))) break; const t = text.substr(i, n); out.push({ t, w: DIC.get(t) || null, py: DIC.has(t) ? DIC.get(t).py : chPy(t) }); i += n; } flush(); return out;
  }

  /* ---------------------------------------------------------------- the word card */
  let pop = null, back = null;
  function close(focus) { if (pop) { pop.remove(); pop = null; document.removeEventListener('keydown', onKey); if (focus && back && back.focus) back.focus(); } }
  const onKey = e => { if (e.key === 'Escape') close(true); };
  function card(t, rect, from) {
    dict(); const w = DIC.get(t), py = w ? w.py : chPy(t), parts = !w || t.length > 1 ? [...t].map(c => DIC.get(c)).filter(x => x && x.zh !== t) : [];
    close(); back = from || document.activeElement; pop = document.createElement('div'); pop.className = 'zp'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', t); pop.dir = lg() === 'ar' ? 'rtl' : 'ltr';
    const ex = w && (window.WORD_EX || {})[t], e1 = ex && (ex.a || ex.s), saved = !!(M().data().vocab || {})[t];
    pop.innerHTML = '<div class="zp-h"><b class="zh" lang="zh">' + esc(t) + '</b><span class="zp-py" lang="zh-Latn" dir="ltr">' + esc(py) + '</span>' + MEEP_VOCAB.sayBtn(t) + '<button type="button" class="zp-x" aria-label="' + T('إغلاق', 'Close', '关闭') + '">' + ic('x') + '</button></div>' +
      (w ? '<dl><div><dt>' + T('العربية', 'Arabic', '阿拉伯语') + '</dt><dd dir="rtl" lang="ar">' + esc(w.ar) + '</dd></div><div><dt>' + T('الإنجليزية', 'English', '英语') + '</dt><dd dir="ltr" lang="en">' + esc(w.en) + '</dd></div></dl>' : '<p class="muted">' + T('هذه الكلمة ليست في قاموس الأكاديمية بعد. هذه قراءتها.', 'This word is not in the academy dictionary yet. This is its reading.', '词典中暂无此词，仅显示读音。') + '</p>') +
      (parts.length ? '<div class="zp-c">' + parts.map(p => '<button type="button" data-w="' + esc(p.zh) + '"><b class="zh" lang="zh">' + esc(p.zh) + '</b><small>' + esc(lg() === 'ar' ? p.ar : p.en) + '</small></button>').join('') + '</div>' : '') +
      (e1 ? '<p class="zp-e"><span class="zh" lang="zh">' + esc(e1[0]) + '</span> ' + MEEP_VOCAB.sayBtn(e1[0]) + '</p>' : '') +
      (w ? '<div class="zp-b"><button type="button" class="btn sm' + (saved ? ' ghost' : '') + '" id="zpS"' + (saved ? ' disabled' : '') + '>' + ic(saved ? 'check' : 'bookmark') + ' ' + (saved ? T('محفوظة للمراجعة', 'Saved for review', '已收藏') : T('احفظها للمراجعة', 'Save for review', '收藏复习')) + '</button><a class="btn ghost sm" href="#/words">' + T('مدرّب الكلمات', 'Word trainer', '词汇训练') + '</a></div>' : '');
    document.body.appendChild(pop); MEEP_VOCAB.bindSay(pop);
    const pw = pop.offsetWidth, ph = pop.offsetHeight, W = document.documentElement.clientWidth, H = window.innerHeight; pop.style.left = Math.max(8, Math.min(W - pw - 8, rect.left + rect.width / 2 - pw / 2)) + 'px'; pop.style.top = Math.max(8, rect.bottom + 8 + ph > H ? rect.top - ph - 8 : rect.bottom + 8) + 'px';
    pop.querySelector('.zp-x').onclick = () => close(true); pop.querySelectorAll('[data-w]').forEach(b => b.onclick = () => card(b.dataset.w, rect, back)); const s = pop.querySelector('#zpS'); if (s) s.onclick = () => { save(w); s.disabled = true; s.classList.add('ghost'); s.innerHTML = ic('check') + ' ' + T('محفوظة للمراجعة', 'Saved for review', '已收藏'); };
    pop.querySelectorAll('a').forEach(a => a.addEventListener('click', () => close())); document.addEventListener('keydown', onKey); pop.querySelector('.zp-x').focus({ preventScroll: true });
  }
  const save = w => MEEP_VOCAB.add(w);

  /* called by the small listener in qx.js with the place that was tapped */
  function tap(e) {
    if (pop && pop.contains(e.target)) return true; const had = !!pop; close();
    let node, off; if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(e.clientX, e.clientY); if (p) { node = p.offsetNode; off = p.offset; } } else if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(e.clientX, e.clientY); if (r) { node = r.startContainer; off = r.startOffset; } }
    if (!node || node.nodeType !== 3) return had; const s = node.data, hit = i => { if (i < 0 || i >= s.length || !HAN.test(s[i])) return null; const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); return [...r.getClientRects()].some(b => e.clientX >= b.left - 2 && e.clientX <= b.right + 2 && e.clientY >= b.top - 4 && e.clientY <= b.bottom + 4) ? i : null; };
    let at = hit(off); if (at == null) at = hit(off - 1); if (at == null) return had;
    let a = at, b = at; while (a > 0 && HAN.test(s[a - 1])) a--; while (b < s.length - 1 && HAN.test(s[b + 1])) b++; let p = a, w = s[at]; for (const x of seg(s.slice(a, b + 1))) { if (at < p + x.t.length) { w = x.t; break; } p += x.t.length; }
    const r = document.createRange(); r.setStart(node, p); r.setEnd(node, p + w.length); const box = r.getBoundingClientRect(); try { const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); } catch (x) { } card(w, box, null); return true;
  }

  /* ---------------------------------------------------------------- four reading modes */
  const MODES = () => [['ar', T('صيني + ترجمة', 'Chinese + translation', '中文＋翻译')], ['py', T('صيني + بينيين', 'Chinese + pinyin', '中文＋拼音')], ['hard', T('صيني + ترجمة الكلمات الصعبة', 'Chinese + hard words', '中文＋难词释义')], ['full', T('صيني كامل', 'Full Chinese', '纯中文')]];
  const known = w => { const r = (M().data().vocab || {})[w.zh]; return r && r.st >= 3 && !r.hard; };
  const hard = x => x.w && (x.w.term || x.t.length > 1) && !known(x.w);
  const short = w => { const m = (lg() === 'ar' ? w.ar : w.en).split(/ \/ |; | \(/)[0]; return m; };
  function html(text, mode) { // formulas stay formulas; Chinese becomes words you can tap
    return String(text || '').split(/(\$[^$]*\$)/).map(p => p[0] === '$' ? '<span dir="ltr">' + MathR.renderText(p, { lang: 'zh', ctx: 'none' }) + '</span>' : seg(p).map(x => x.w !== undefined || x.py ? (() => { const g = mode === 'py' ? x.py : mode === 'hard' && hard(x) ? short(x.w) : ''; return '<span class="zw' + (mode === 'hard' && g ? ' hd' : '') + '" role="button" tabindex="0" data-z="' + esc(x.t) + '">' + (g ? '<ruby>' + esc(x.t) + '<rt' + (mode === 'py' ? ' lang="zh-Latn"' : '') + '>' + esc(g) + '</rt></ruby>' : esc(x.t)) + '</span>'; })() : MathR.renderText(x.t, { lang: 'zh', ctx: 'none' })).join('')).join('');
  }
  const bind = el => el.querySelectorAll('.zw').forEach(s => { const go = e => { e.preventDefault(); e.stopPropagation(); card(s.dataset.z, s.getBoundingClientRect(), s); }; s.onclick = go; s.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') go(e); }; });
  const spoken = t => String(t).replace(/\$[^$]*\$/g, '，').replace(/<[^>]+>/g, '');
  /* parts: [[chinese, translation, label]] */
  function reader(box, parts, o) {
    o = o || {}; let mode = M().safeGet('meep_zhmode') || 'ar'; if (!MODES().some(m => m[0] === mode)) mode = 'ar';
    function draw() {
      box.innerHTML = '<div class="seg zr-m" role="group" aria-label="' + T('طريقة القراءة', 'Reading mode', '阅读模式') + '">' + MODES().map(m => '<button type="button" data-m="' + m[0] + '" class="' + (m[0] === mode ? 'on' : '') + '" aria-pressed="' + (m[0] === mode) + '">' + m[1] + '</button>').join('') + '</div>' +
        '<div class="zr m-' + mode + '">' + parts.map(p => '<div class="zr-p">' + (p[2] ? '<b class="zr-l">' + p[2] + '</b>' : '') + '<div class="zr-z"><span class="zh" lang="zh" dir="ltr">' + html(p[0], mode) + '</span> ' + (HAN.test(p[0]) ? MEEP_VOCAB.sayBtn(spoken(p[0])) : '') + '</div>' + (mode === 'ar' && p[1] ? '<div class="zr-t">' + p[1] + '</div>' : '') + '</div>').join('') + '</div>' +
        '<p class="muted zr-n">' + ic('hanzi') + ' ' + T('اضغط أي كلمة لترى نطقها ومعناها وتحفظها.', 'Tap any word for its sound and meaning, and to save it.', '点击任意词语查看读音和释义，并可收藏。') + '</p>' + (o.words === false ? '' : '<div class="zr-w"></div>');
      bind(box); MEEP_VOCAB.bindSay(box); box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; M().safeSet('meep_zhmode', mode); draw(); });
      const W = box.querySelector('.zr-w'); if (!W) return; const list = []; parts.forEach(p => String(p[0]).split(/\$[^$]*\$/).forEach(s => seg(s).forEach(x => { if (x.w && x.w.term && !list.includes(x.w)) list.push(x.w); }))); if (!list.length) return;
      const D = M().data().vocab || {}, left = list.filter(w => !D[w.zh]); W.innerHTML = '<h4>' + T('مصطلحات هذا السؤال', 'Terms in this question', '本题术语') + '</h4><div class="chips">' + list.map(w => '<button type="button" class="chip" data-z="' + esc(w.zh) + '"><span class="zh" lang="zh">' + esc(w.zh) + '</span> ' + esc(short(w)) + (D[w.zh] ? ' ' + ic('check') : '') + '</button>').join('') + '</div>' + (left.length ? '<button type="button" class="btn sm" id="zrA">' + ic('bookmark') + ' ' + T('احفظها كلها للمراجعة', 'Save all for review', '全部收藏') + '</button>' : '');
      W.querySelectorAll('.chip').forEach(b => b.onclick = () => card(b.dataset.z, b.getBoundingClientRect(), b)); const a = W.querySelector('#zrA'); if (a) a.onclick = () => { left.forEach(save); draw(); M().toast(T('حُفظت ' + N(left.length) + ' كلمة للمراجعة', 'Saved for review: ' + left.length, '已收藏 ' + left.length + ' 个词')); };
    }
    draw();
  }
  const optZh = o => typeof o === 'string' ? o : o ? (o.zh || o.en || '') : '';
  function qParts(q) {
    const tr = lg() === 'zh' ? (q.q.en || '') : (q.q[lg()] || q.q.en), P = q.passage ? (window.PASSAGES || {})[q.passage] : null, ctx = q.ctx || ({ math: 'math', physics: 'phys', chemistry: 'chem' })[q.s] || 'none';
    const out = []; if (P) out.push([typeof P === 'string' ? P : P.zh || '', '', T('النص', 'Passage', '短文')]); out.push([q.q.zh, M().R(tr, ctx), T('السؤال', 'Question', '题目')]);
    q.o.forEach((o, i) => { const z = optZh(o); if (HAN.test(z)) out.push([z, typeof o === 'object' ? M().R(lg() === 'zh' ? o.en || '' : M().L(o), ctx) : '', 'ABCDEFGH'[i]]); }); return out;
  }
  window.MEEP_QXP = window.MEEP_QXP || {};
  MEEP_QXP.zh = function (box, q) {
    const el = document.createElement('div'); el.className = 'zr-box'; box.appendChild(el); reader(el, qParts(q));
    const ph = PH().filter(p => p.re.test(spoken(q.q.zh))); if (ph.length) { const d = document.createElement('div'); d.className = 'zr-ph'; d.innerHTML = '<h4>' + T('كيف صيغ هذا السؤال؟', 'How is this question phrased?', '本题问法') + '</h4>' + ph.slice(0, 3).map(p => '<p><b class="zh" lang="zh">' + esc(p.z) + '</b> — ' + esc(M().L(p.m)) + '</p>').join('') + '<a class="idea-link" href="#/zh-phrases">' + T('كل صيغ الأسئلة الصينية', 'All Chinese question patterns', '全部问法') + '</a>'; el.appendChild(d); }
  };

  /* ---------------------------------------------------------------- how Chinese questions are phrased */
  const P = (g, z, re, ar, en, zh, tipA, tipE, exz, exa, exe) => ({ g, z, re, m: { ar, en, zh }, tip: { ar: tipA, en: tipE, zh: '' }, ex: [exz, exa, exe] });
  let PHL = null;
  const PH = () => PHL || (PHL = [
    P('ask', '下列……正确的是', /下列.*正确的(是|有)|正确的是/, 'أيّ مما يلي صحيح', 'Which of the following is correct', '选出正确的一项', 'المطلوب عبارة صحيحة واحدة. احذف العبارات الخاطئة أولًا.', 'One true statement is wanted. Cross out the false ones first.', '下列关于加速度的说法，正确的是哪一项？', 'أيّ العبارات التالية عن التسارع صحيحة؟', 'Which of these statements about acceleration is correct?'),
    P('ask', '下列……错误的是 / 不正确的是', /错误的(是|有)|不正确的(是|有)/, 'أيّ مما يلي خاطئ', 'Which of the following is wrong', '选出错误的一项', 'هنا نختار العبارة الخاطئة. ضع خطًا تحت 错误 أو 不正确 قبل قراءة الخيارات.', 'Here the false statement is the answer. Underline 错误 or 不正确 before you read the options.', '下列说法中，错误的是哪一项？', 'أيّ العبارات التالية خاطئة؟', 'Which of these statements is wrong?'),
    P('ask', '不可能是 / 不能', /不可能|不能(?!大于|小于)/, 'لا يمكن أن يكون', 'Cannot be', '不可能的情况', 'النفي 不 يقلب المطلوب: ثلاثة خيارات ممكنة وواحد مستحيل.', 'The 不 reverses the question: three options are possible, one is not.', 'Bakeel 抛一枚骰子，点数不可能是几？', 'رمى بكيل نردًا، فأيّ عدد لا يمكن أن يظهر؟', 'Bakeel throws a die. Which number cannot appear?'),
    P('ask', '求……', /(^|[，。；：,;\s])求|，求/, 'أوجد…', 'Find …', '求出结果', 'ما بعد 求 مباشرة هو المطلوب.', 'What comes right after 求 is what you must find.', '已知速度和时间，求路程。', 'السرعة والزمن معلومان، أوجد المسافة.', 'The speed and the time are known. Find the distance.'),
    P('ask', '则……为（　） / 则……等于', /则/, 'إذن … يساوي', 'Then … is', '得出结论', 'قبل 则 المعطيات، وبعدها المطلوب.', 'Before 则 are the givens, after it is what is asked.', '若一个数的两倍是十，则这个数为几？', 'إذا كان ضعف عدد يساوي عشرة، فما هذا العدد؟', 'If twice a number is ten, what is the number?'),
    P('ask', '……是多少 / 多大 / 多长', /多少|多大|多长|多高|多远/, 'كم مقدار…', 'How much / how large / how long', '询问数值', 'الجواب عدد غالبًا مع وحدة. طابق الوحدة قبل الاختيار.', 'The answer is a number, usually with a unit. Match the unit before you choose.', '小球落地时的速度是多大？', 'كم سرعة الكرة لحظة وصولها إلى الأرض؟', 'How large is the speed of the ball when it lands?'),
    P('ask', '……的取值范围是', /取值范围/, 'مجموعة القيم الممكنة لـ…', 'The range of possible values of …', '求范围', 'الجواب فترة وليس عددًا واحدًا. انتبه للأقواس المفتوحة والمغلقة.', 'The answer is an interval, not one number. Watch open and closed ends.', '如果方程有两个实数根，求参数的取值范围。', 'إذا كان للمعادلة جذران حقيقيان، فأوجد القيم الممكنة للوسيط.', 'If the equation has two real roots, find the range of the parameter.'),
    P('ask', '判断 / 是否', /判断|是否/, 'حدّد هل…', 'Decide whether …', '判断真假', '是否 تعني «هل أم لا».', '是否 means “whether or not”.', '判断两条直线是否平行。', 'حدّد هل المستقيمان متوازيان.', 'Decide whether the two lines are parallel.'),
    P('given', '已知……', /已知/, 'معلوم أن…', 'It is given that …', '给出条件', 'كل ما بعد 已知 معطيات. انقلها إلى ورقتك قبل الحل.', 'Everything after 已知 is given. Copy it down before you solve.', '已知 Bakeel 的自行车每秒走五米。', 'معلوم أن دراجة بكيل تقطع خمسة أمتار كل ثانية.', 'It is given that Bakeel’s bicycle covers five metres every second.'),
    P('given', '设…… / 令……', /设|令/, 'نفرض أن…', 'Let …', '引入符号', 'تعريف رمز أو دالة وليس سؤالًا.', 'It introduces a symbol or a function; it is not a question.', '设这个数为 x。', 'نفرض أن العدد هو x.', 'Let the number be x.'),
    P('given', '若…… / 如果……', /若|如果/, 'إذا كان…', 'If …', '假设条件', '若 تعني إذا وتأتي معها 则 غالبًا.', '若 means if, and 则 usually follows.', '若电压不变，电阻增大，电流怎样变化？', 'إذا بقي الجهد ثابتًا وزادت المقاومة، فكيف يتغير التيار؟', 'If the voltage stays the same and the resistance increases, how does the current change?'),
    P('given', '当……时', /当[^，。]{1,20}时/, 'عندما…', 'When …', '限定时刻或条件', 'الشرط محصور بين 当 و 时.', 'The condition sits between 当 and 时.', '当温度升高时，分子运动加快。', 'عندما ترتفع درجة الحرارة تسرع حركة الجزيئات.', 'When the temperature rises, the molecules move faster.'),
    P('given', '如图所示', /如图/, 'كما في الشكل', 'As shown in the figure', '看图', 'بعض المعطيات موجودة في الشكل فقط.', 'Some of the givens are only in the figure.', '如图所示，物块放在水平面上。', 'كما في الشكل، وُضع قالب على سطح أفقي.', 'As shown in the figure, a block is placed on a level surface.'),
    P('given', '不计…… / 忽略……', /不计|忽略/, 'يُهمل…', 'Neglect …', '忽略因素', 'العامل المذكور لا يدخل في الحل، مثل مقاومة الهواء 空气阻力.', 'The thing named does not enter the solution, for example 空气阻力 (air resistance).', '不计空气阻力，小球自由下落。', 'بإهمال مقاومة الهواء تسقط الكرة سقوطًا حرًّا.', 'Neglecting air resistance, the ball falls freely.'),
    P('given', '由静止开始', /静止开始|由静止|从静止/, 'بدأ من السكون', 'Starting from rest', '初速度为零', 'معطى مخفي: السرعة الابتدائية تساوي صفرًا.', 'A hidden given: the initial velocity is zero.', '汽车由静止开始做匀加速直线运动。', 'بدأت السيارة من السكون بحركة مستقيمة متسارعة بانتظام.', 'The car starts from rest and accelerates uniformly in a straight line.'),
    P('given', '匀速 / 匀加速', /匀速|匀加速|匀变速/, 'سرعة ثابتة / تسارع ثابت', 'Constant velocity / constant acceleration', '运动类型', '匀速 تعني أن محصلة القوى صفر. 匀加速 تعني أن التسارع ثابت لا السرعة.', '匀速 means zero net force. 匀加速 means the acceleration is constant, not the speed.', 'Bakeel 骑自行车匀速前进。', 'يسير بكيل بدراجته بسرعة ثابتة.', 'Bakeel rides forward at constant speed.'),
    P('given', '标准状况下 / 常温下', /标准状况|标况|常温/, 'في الظروف القياسية / في حرارة الغرفة', 'At standard conditions / at room temperature', '给出温度压强', 'الحجم المولي 22.4 لترًا يُستعمل عند 标准状况 فقط.', 'The molar volume 22.4 L applies only at 标准状况.', '标准状况下，一摩尔气体的体积是多少？', 'كم حجم مول واحد من الغاز في الظروف القياسية؟', 'What is the volume of one mole of gas at standard conditions?'),
    P('word', '至少 / 至多', /至少|至多/, 'على الأقل / على الأكثر', 'At least / at most', '范围限制', '至少 تعني أكبر من أو يساوي، و 至多 تعني أصغر من أو يساوي.', '至少 means ≥ and 至多 means ≤.', 'Bakeel 至少答对几道题才能及格？', 'كم سؤالًا على الأقل يجب أن يصيب بكيل لينجح؟', 'At least how many questions must Bakeel get right to pass?'),
    P('word', '不大于 / 不小于 / 不超过', /不大于|不小于|不超过|不少于/, 'لا يزيد عن / لا يقل عن', 'Not greater than / not less than', '含等号的不等关系', '不大于 هي أصغر من أو يساوي، والتساوي داخل فيها.', '不大于 is ≤: equality is included.', '找出不大于五的正整数。', 'أوجد الأعداد الصحيحة الموجبة التي لا تزيد عن خمسة.', 'Find the positive integers not greater than five.'),
    P('word', '增大到 / 增大了', /增大到|增大了|增加到|增加了|减小到|减小了|减少到|减少了/, 'زاد إلى / زاد بمقدار', 'Increased to / increased by', '到与了的区别', '到 تعطي القيمة النهائية، و 了 تعطي مقدار التغير. خلطهما خطأ شائع.', '到 gives the final value, 了 gives the change. Mixing them is a common mistake.', '电压从二伏增大到六伏，增大了四伏。', 'زاد الجهد من فولتين إلى ستة فولتات، أي زاد بمقدار أربعة فولتات.', 'The voltage rose from two volts to six volts: it rose by four volts.'),
    P('word', '是……的几倍', /倍/, 'كم ضعفًا', 'How many times', '倍数关系', 'ما بعد 是 هو المرجع الذي نقسم عليه.', 'What comes after 是 is the reference: divide by it.', '甲的速度是乙的几倍？', 'سرعة الأول كم ضعف سرعة الثاني؟', 'How many times the speed of B is the speed of A?'),
    P('word', '与……成正比 / 成反比', /成正比|成反比|正比|反比/, 'يتناسب طرديًا / عكسيًا مع…', 'Proportional / inversely proportional to …', '比例关系', 'في 反比 يثبت حاصل الضرب، وفي 正比 تثبت النسبة.', 'With 反比 the product is constant, with 正比 the ratio is.', '电流与电压成正比，与电阻成反比。', 'يتناسب التيار طرديًا مع الجهد وعكسيًا مع المقاومة.', 'The current is proportional to the voltage and inversely proportional to the resistance.'),
    P('word', '分别为', /分别/, 'على الترتيب', 'Respectively', '按顺序对应', 'رتّب الجواب بترتيب ورود الأسماء نفسه.', 'Give the values in the same order as the names.', '两个物体的质量分别为二千克和三千克。', 'كتلتا الجسمين على الترتيب كيلوغرامان وثلاثة كيلوغرامات.', 'The masses of the two objects are two and three kilograms respectively.'),
    P('word', '恒成立 / 任意', /恒成立|任意|恒为/, 'يتحقق دائمًا / لكل…', 'Always holds / for every …', '对所有值成立', 'الشرط يجب أن يصح لكل القيم، فابحث عن أسوأ حالة (أصغر قيمة أو أكبر قيمة).', 'It must be true for every value, so look at the worst case (the minimum or maximum).', '对任意实数，不等式恒成立。', 'تتحقق المتباينة دائمًا لكل عدد حقيقي.', 'The inequality always holds for every real number.'),
    P('word', '充分不必要条件', /充分|必要/, 'شرط كافٍ وغير لازم', 'Sufficient but not necessary condition', '条件关系', '充分 تعني أن الأول يؤدي إلى الثاني، و 必要 تعني أن الثاني يؤدي إلى الأول.', '充分: the first leads to the second. 必要: the second leads to the first.', '“下雨”是“地面湿”的充分不必要条件。', '«نزول المطر» شرط كافٍ وغير لازم لأن «تبتل الأرض».', '“It rains” is sufficient but not necessary for “the ground is wet”.')
  ]);
  const G = () => ({ ask: [T('كيف يُطرح السؤال؟', 'How the question is asked', '设问方式'), 'help'], given: [T('كيف تُكتب المعطيات؟', 'How the givens are written', '条件表述'), 'list'], word: [T('كلمات صغيرة تغيّر الجواب', 'Small words that change the answer', '关键小词'), 'alert'] });
  function vPhrases(v, params) {
    const L = PH(), lang = lg(); let qi = 0, score = 0, order = [];
    v.innerHTML = '<div class="crumbs"><a href="#/home">' + M().t('home') + '</a> / ' + T('صياغة الأسئلة الصينية', 'How Chinese questions are phrased', '中文题目问法') + '</div><div class="hero cx-hero"><span class="sec-tag">' + ic('hanzi') + ' ' + T('الصينية الأكاديمية', 'Academic Chinese', '学术中文') + '</span><h1>' + T('كيف تُصاغ أسئلة الاختبار بالصينية؟', 'How are Chinese exam questions phrased?', '考试题目怎么问？') + '</h1><p>' + T(N(L.length) + ' صيغة تتكرر في أسئلة الرياضيات والفيزياء والكيمياء. إذا عرفت الصيغة عرفت المطلوب قبل أن تفهم كل كلمة.', L.length + ' patterns that keep coming back in maths, physics and chemistry. Know the pattern and you know what is asked before you know every word.', '数理化题目中反复出现的 ' + L.length + ' 种问法。') + '</p><div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn gold" id="pqGo">' + ic('check') + ' ' + T('اختبر فهمك للصيغ', 'Test yourself', '自测') + '</button><a class="btn ghost" href="#/words?c=exam">' + T('مصطلحات لغة الاختبار', 'Exam language terms', '考试用语') + '</a></div></div><div id="pqBox"></div>' +
      ['ask', 'given', 'word'].map(g => '<h2 class="gd-u">' + ic(G()[g][1]) + ' ' + G()[g][0] + '</h2><div class="gd-g">' + L.map((p, i) => p.g !== g ? '' : '<article class="card gd-c"><h3><span class="zh" lang="zh">' + html(p.z.replace(/\$/g, ''), 'full') + '</span></h3><p><b>' + esc(M().L(p.m)) + '</b></p>' + (lang === 'zh' ? '' : '<p>' + ic('bulb') + ' ' + esc(M().L(p.tip)) + '</p>') + '<div class="zr-z"><span class="zh" lang="zh" dir="ltr">' + html(p.ex[0], 'py') + '</span> ' + MEEP_VOCAB.sayBtn(p.ex[0]) + '</div>' + (lang === 'zh' ? '' : '<p class="muted">' + esc(lang === 'ar' ? p.ex[1] : p.ex[2]) + '</p>') + '<button type="button" class="btn ghost sm" data-f="' + i + '">' + ic('search') + ' ' + T('أسئلة بهذه الصيغة', 'Questions with this pattern', '含此问法的题目') + '</button></article>').join('') + '</div>').join('') +
      '<p class="muted" style="margin-top:18px">' + ic('info') + ' ' + T('الجمل أعلاه أمثلة تعليمية أصلية من الأكاديمية، والقصص فيها من نسج الخيال. الأسئلة التي يفتحها الزر من بنك الأسئلة.', 'The sentences above are original teaching examples by the academy; their stories are fictional. The button opens questions from the bank.', '以上例句为学院原创教学例句，情节虚构；按钮打开题库中的题目。') + '</p>';
    bind(v); MEEP_VOCAB.bindSay(v);
    v.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { b.disabled = true; CSCA.need({ subj: 'all' }).then(() => { b.disabled = false; const p = L[+b.dataset.f], ids = M().BANK.filter(q => q.s !== 'chinese' && q.q.zh && p.re.test(spoken(q.q.zh))).sort((a, c) => (c.src && c.src.k !== 'trial' ? 1 : 0) - (a.src && a.src.k !== 'trial' ? 1 : 0)).map(q => q.id); if (!ids.length) return M().toast(T('لا توجد أسئلة بهذه الصيغة في البنك الآن.', 'No question with this pattern in the bank now.', '题库暂无此问法。')); const nx = document.createElement('span'); nx.className = 'zr-c'; nx.innerHTML = '<b class="num">' + N(ids.length) + '</b> ' + T('سؤالًا', 'questions', '道题') + ' <button type="button" class="btn sm">' + T('ابدأ ' + N(Math.min(10, ids.length)), 'Start ' + Math.min(10, ids.length), '开始 ' + Math.min(10, ids.length)) + '</button>'; b.replaceWith(nx); nx.querySelector('button').onclick = () => { M().setSession(ids.slice(0, 10)); location.hash = '#/practice?ids=1&n=10&t=' + encodeURIComponent(p.z) + '&back=' + encodeURIComponent('#/zh-phrases'); }; }).catch(() => { b.disabled = false; M().toast(T('تعذّر التحميل. تحقّق من الاتصال.', 'Could not load. Check your connection.', '加载失败，请检查网络。')); }); });
    const box = v.querySelector('#pqBox'), sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, mean = p => lang === 'zh' ? p.m.en : M().L(p.m);
    function quiz() {
      if (qi >= order.length) { box.innerHTML = '<section class="card co-h' + (score >= 8 ? ' on' : '') + '" role="status"><b class="num">' + N(score) + '/' + N(order.length) + '</b><p>' + (score >= 8 ? T('ممتاز، صيغ الأسئلة واضحة لك.', 'Excellent, you read the patterns well.', '很好，问法已掌握。') : T('راجع البطاقات أدناه ثم أعد المحاولة.', 'Read the cards below and try again.', '请复习下方卡片后再试。')) + '</p><button type="button" class="btn" id="pqA">' + T('أعد الاختبار', 'Again', '再来一次') + '</button></section>'; box.querySelector('#pqA').onclick = start; return; }
      const p = order[qi], op = sh([p].concat(sh(L.filter(x => x !== p)).slice(0, 3)));
      box.innerHTML = '<section class="card"><p class="muted num">' + N(qi + 1) + '/' + N(order.length) + '</p><h3>' + T('ما معنى ما بين القوسين في هذه الجملة؟', 'What does the pattern in this sentence mean?', '句中问法是什么意思？') + '</h3><p class="zr-z"><b class="zh" lang="zh">【' + esc(p.z) + '】</b> <span class="zh" lang="zh">' + html(p.ex[0], 'full') + '</span></p><div class="opts">' + op.map((x, i) => '<button type="button" class="opt" data-i="' + i + '"><span class="L">' + 'ABCD'[i] + '</span><span>' + esc(mean(x)) + '</span></button>').join('') + '</div><div id="pqF" role="status"></div></section>'; bind(box);
      box.querySelectorAll('.opt').forEach(b => b.onclick = () => { const ok = op[+b.dataset.i] === p; if (ok) score++; box.querySelectorAll('.opt').forEach((x, i) => { x.disabled = true; if (op[i] === p) x.classList.add('ok'); }); if (!ok) b.classList.add('no'); box.querySelector('#pqF').innerHTML = '<p>' + ic(ok ? 'check' : 'x') + ' <b>' + (ok ? T('صحيح', 'Correct', '正确') : T('ليس هذا', 'Not this one', '不对')) + '</b> — ' + esc(lang === 'zh' ? p.m.zh : M().L(p.tip)) + '</p><button type="button" class="btn" id="pqN">' + T('التالي', 'Next', '下一题') + '</button>'; const n = box.querySelector('#pqN'); n.onclick = () => { qi++; quiz(); }; n.focus(); });
    }
    function start() { qi = 0; score = 0; order = sh(L).slice(0, 10); quiz(); box.scrollIntoView({ block: 'start' }); }
    v.querySelector('#pqGo').onclick = start;
  }
  window.MEEP_VIEWS = Object.assign(window.MEEP_VIEWS || {}, { 'zh-phrases': vPhrases });
  window.MEEP_ZHREAD = { seg, tap, card, html, reader, bind, close, PH, dict };
})();
