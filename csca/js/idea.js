/* CSCA Question Intelligence Engine, the part the student sees: two hints before the answer, the full structured
   solution after it, the pattern buttons (same idea, easier, harder, other data, reversed, exam-like, challenge,
   lesson, law) and the repair path after a mistake (explain → easier → three similar → harder → scheduled retest).
   Questions come from the published bank first; when it has none, the studio builds one and proves its answer. */
(function () {
  'use strict';
  const M = () => window.MEEP, C = () => window.MEEP_CONCEPTS, E = () => window.MEEP_ENGINE, ic = n => window.ICO ? ICO(n) : '';
  const lg = () => M().prefs().lang || 'ar', T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e, N = x => M().N(x), L = o => M().L(o), esc = s => M().esc(s);
  const R = (s, q) => M().R(s, q.s === 'chinese' ? 'none' : M().ctxOf(q)), L8 = 'ABCDEFGH', isEx = q => !!(q.src && q.src.k !== 'trial');
  const conceptOf = q => C().of(q) || (q.gen && C().byId(q.gen.c)) || null;
  const fams = q => q.gen && q.gen.fam;
  /* the details of a question: from the chapter's solution file, from a question built on the device, or none (older questions) */
  function info(q) {
    const x = CSCA.X[q.id]; if (x) return x; const g = q.gen; if (!g || !g.why) return null;
    return { why: g.why, quick: g.quick, name: g.name, given: g.given || [], ask: g.ask, law: g.law || [] };
  }
  const load = q => CSCA.need({ ch: ['concepts'] }).then(() => C().load()).then(() => { const l = M().CUR.lessonById[q.l]; return CSCA.X[q.id] || !l || (q.gen && q.gen.why) || !M().QBY[q.id] ? 0 : CSCA.details(l.u).catch(() => 0); });
  const lawHTML = (q, x, c) => { const f = x && x.law && x.law.length ? x.law : c ? c.f : []; if (!f.length) return ''; return q.s === 'chinese' ? '<div class="formula"><div class="f zh" lang="zh" dir="ltr">' + f.map(z => esc(z.replace(/\\ /g, ' '))).join('　') + '</div></div>' : '<div class="formula">' + f.map(z => '<div class="f">' + R('$' + z + '$', q) + '</div>').join('') + '</div>'; };
  /* the notes of a concept belong to its own laws; a question that uses another law of the lesson gets a note about that law */
  const nl = s => String(s).replace(/\\[,;! ]|[\s{}]/g, '').replace(/\\(left|right)(?![a-z])/g, '');
  const fits = (x, c) => !x || !x.law || !x.law.length || !c || x.law.some(z => c.f.some(y => nl(y) === nl(z) || nl(y).includes(nl(z)) || nl(z).includes(nl(y))));
  function reason(q, x, c) {
    if (fits(x, c)) return c ? [L(c.r), L(c.t)] : []; const g = (x.given || []).map(z => L(z.n)), a = x.ask && L(x.ask);
    return [g.length && a ? T('المعطيات: ' + g.join('، ') + '. والمطلوب: ' + a + '. هذا هو القانون الذي يجمعها مباشرة.', 'Given: ' + g.join(', ') + '. Required: ' + a + '. This law links them directly.', '已知：' + g.join('、') + '；所求：' + a + '。该公式直接联系这些量。') : a ? T('المطلوب: ' + a + '. وهذا القانون يربطه مباشرة بالكميات المذكورة في السؤال.', 'Required: ' + a + '. This law links it directly to the quantities in the question.', '所求：' + a + '。该公式把它与题中各量直接联系起来。') : T('هذا القانون يربط الكميات المذكورة في السؤال مباشرة، دون كمية مجهولة زائدة.', 'This law links the quantities in the question directly, with no extra unknown.', '该公式直接联系题中各量，不含多余未知量。')];
  }
  const mistake = (x, c) => { if (fits(x, c)) return c ? L(c.m) : ''; const w = (x.why || []).filter(Boolean).map(L); return w.find(z => !/خطأ حسابي|Slip in|Arithmetic|计算错误|代入时/.test(z)) || w[0] || ''; };
  const row = (i, t, h, k) => h ? '<section class="ss' + (k ? ' ' + k : '') + '"><h5>' + ic(i) + ' ' + t + '</h5><div>' + h + '</div></section>' : '';
  const secsOf = q => q.sc || (q.gen && q.gen.secs) || Math.round((E().EXPECT_MS[q.s] || 75000) / 1000);
  const level = d => [T('سهل', 'Easy', '简单'), T('متوسط', 'Medium', '中等'), T('صعب', 'Hard', '较难'), T('تحدٍّ', 'Challenge', '挑战')][(d || 2) - 1];

  /* ------------------------------------------------ what the stem gives and asks (for questions without stored givens) */
  function parts(q) {
    const s = q.s === 'chinese' ? '' : L(q.q); if (!s || /\n/.test(s)) return null;
    const seg = s.split(/(?<=[.。？?؟!])\s+|(?<=[。？])/).map(x => x.trim()).filter(Boolean); if (!seg.length) return null;
    const ask = seg[seg.length - 1]; const given = seg.slice(0, -1).join(' ');
    return { given, ask: seg.length > 1 || /[؟?？]$/.test(ask) ? ask : '' };
  }
  /* why another option is wrong, from the numbers alone: only relations that can be proved are stated */
  function relation(a, b) {
    if (!a || !b || !b.v) return ''; if (a.u !== b.u && Math.abs(a.v - b.v) < 1e-9) return T('الرقم صحيح لكن الوحدة خاطئة.', 'Right number, wrong unit.', '数值对，单位错。'); if (a.u !== b.u) return '';
    const k = a.v / b.v, near = z => Math.abs(k / z - 1) < 1e-6; if (near(-1)) return T('الناتج نفسه بإشارة معكوسة.', 'The same result with the opposite sign.', '结果相同但符号相反。');
    if (near(2)) return T('ضعف الناتج الصحيح: راجع عاملًا قدره 2.', 'Twice the right result: check a factor of 2.', '是正确结果的2倍：检查系数2。'); if (near(0.5)) return T('نصف الناتج الصحيح: راجع عاملًا قدره 2.', 'Half the right result: check a factor of 2.', '是正确结果的一半：检查系数2。');
    if (Math.abs(a.v * b.v - 1) < 1e-9 && Math.abs(b.v) !== 1) return T('مقلوب الناتج الصحيح: القسمة معكوسة.', 'The reciprocal of the right result: the division is upside down.', '是正确结果的倒数：除法颠倒了。');
    if (Math.abs(a.v - b.v * b.v) < 1e-9 && Math.abs(b.v) > 1) return T('مربع الناتج الصحيح: نُسي الجذر.', 'The square of the right result: the root was left out.', '是正确结果的平方：忘记开方。'); if (Math.abs(a.v * a.v - b.v) < 1e-9 && b.v > 1) return T('جذر الناتج الصحيح: أُخذ جذر زائد.', 'The square root of the right result: one root too many.', '多开了一次方。');
    const l = Math.log10(Math.abs(k)); if (Math.abs(l) > 0.5 && Math.abs(l - Math.round(l)) < 1e-9) return T('الفرق قوة للعدد 10: راجع تحويل الوحدات.', 'Off by a power of 10: check the unit conversion.', '相差10的幂：检查单位换算。'); return '';
  }
  /* the letter of the answer is shown in the heading, so it is left out of the text */
  const bare = z => String(z).replace(/\s*(?:Answer [A-H]\.?|→ \(?[A-H]\)?\.?|⇒ [A-H]\.?|الإجابة:? ?\(?[A-H]\)?\.?|← \(?[A-H]\)?\.?|[，,]?\s*选\s*[A-H](?![A-Za-z])\s*。?)\s*$/, '').trim();
  const linesOf = q => { const s = (L(q.e) || '').split('\n').map(z => bare(z) || '').filter(Boolean); return s.length ? s : (L(q.e) || '').split('\n').filter(Boolean); };
  const SLIP = /^(?:خطأ حسابي(?::| في التعويض)|A calculation slip|计算错误)/;
  function whyNot(q, x, i) {
    const num = E().numOf, s = x && x.why && x.why[i] ? L(x.why[i]) : '', w = s && !SLIP.test(s) ? s : relation(num ? num(q.o[i]) : null, num ? num(q.o[q.a]) : null);
    return w || s;
  }
  /* 🟢 / 🔴 every option with its own reason; the right one and the one the student chose are open */
  function optionsHTML(q, x, pick) {
    const ls = linesOf(q);
    return '<div class="op" role="group" aria-label="' + T('تحليل كل خيار', 'Every option explained', '逐项解析') + '">' + q.o.map((o, i) => {
      const ok = i === q.a, w = ok ? '' : whyNot(q, x, i), open = ok || i === pick;
      const body = ok ? ls.slice(-2).map(z => '<p>' + R(z, q) + '</p>').join('') : w ? '<p>' + R(w, q) + '</p>' : '<p class="muted">' + T('لا يطابق ناتج الحل ', 'It does not match the result ', '与解答结果不符：') + '<span class="' + (q.s === 'chinese' ? 'zh' : '') + '">' + M().optText(q.o[q.a], q) + '</span>' + T('. لم يُكتب لهذا الخيار سبب خاص بعد.', '. No separate reason has been written for this option yet.', '。该选项暂无单独说明。') + '</p>';
      return '<details class="op-i ' + (ok ? 'ok' : 'no') + (i === pick ? ' me' : '') + '"' + (open ? ' open' : '') + '><summary><span class="op-d" aria-hidden="true">' + (ok ? '🟢' : '🔴') + '</span><b>' + (ok ? T('لماذا ' + L8[i] + ' صحيحة؟', 'Why is ' + L8[i] + ' right?', '为什么 ' + L8[i] + ' 正确？') : T('لماذا ' + L8[i] + ' خاطئة؟', 'Why is ' + L8[i] + ' wrong?', '为什么 ' + L8[i] + ' 错误？')) + '</b><span class="op-t ' + (q.s === 'chinese' ? 'zh' : '') + '">' + M().optText(o, q) + '</span>' + (i === pick ? '<small class="op-m">' + T('اختيارك', 'Your choice', '你的选择') + '</small>' : '') + '</summary><div class="op-b">' + body + '</div></details>';
    }).join('') + '</div>';
  }
  /* ------------------------------------------------ the structured solution, in three levels */
  const LV = [['quick', '⚡', () => T('سريع للاختبار', 'Quick, for the exam', '考场速解')], ['full', '📘', () => T('مفصّل للمبتدئ', 'Step by step', '详细讲解')], ['deep', '🔬', () => T('متقدّم وعميق', 'Advanced', '深入理解')]];
  const lvNow = () => { try { const k = localStorage.getItem('meep:solLv'); return LV.some(z => z[0] === k) ? k : 'full'; } catch (e) { return 'full'; } };
  function solution(q, o) {
    const x = info(q), c = conceptOf(q), l = M().CUR.lessonById[q.l], ctx = q, p = x && x.given && x.given.length ? null : parts(q), now = lvNow(), pick = o && o.pick != null && o.pick !== q.a ? o.pick : null;
    const lines = linesOf(q), steps = lines.length > 1 ? '<ol class="steps">' + lines.map(z => '<li>' + R(z, ctx) + '</li>').join('') + '</ol>' : '<p>' + R(lines[0] || '', ctx) + '</p>';
    const given = x && x.given && x.given.length ? '<ul class="ss-given">' + x.given.map(g => '<li>' + R(L(g.n) + ': $' + g.sym + '=' + String(g.t).replace(/^\$|\$$/g, '') + '$', q) + '</li>').join('') + '</ul>' : p && p.given ? '<p>' + R(p.given, q) + '</p>' : '';
    const ask = x && x.ask ? '<p>' + R(L(x.ask), q) + '</p>' : p && p.ask ? '<p>' + R(p.ask, q) + '</p>' : '';
    const ver = q.v ? T('حُلّ السؤال آليًا بطريقة مستقلة وطابقت النتيجة الإجابة', 'Solved again automatically by an independent method; the result matches', '已由独立程序重新求解，结果一致') : q.gen && q.gen.o ? T('تحقّق النظام من الإجابة عند بناء السؤال', 'Answer checked by the system when the question was built', '生成时系统已验证答案') : x && x.why ? T('أُعيد حل السؤال آليًا وطابقت النتيجة الإجابة، وكُتب سبب كل خيار', 'Solved again by machine review; the result matches, and each option has its reason', '已由机器重新求解并核对，逐项写明原因') : T('اجتاز الفحص الآلي للصياغة والمنطق', 'Passed the automatic checks of wording and logic', '已通过题干与逻辑的自动检查');
    const kind = isEx(q) ? L((M().EXAMS[q.src.exam] || {}).name) || q.src.exam : T('سؤال تدريبي أصلي من المنصة، وليس من اختبار رسمي', 'Original practice question of the platform, not from an official exam', '平台原创练习题，非官方试题');
    const law = lawHTML(q, x, c), z = q.s === 'chinese', tip = c && fits(x, c) ? '<p>' + R(L(c.t), q) + '</p>' : '', secs = secsOf(q), time = N(secs) + T(' ثانية', ' s', ' 秒');
    const lawRow = row('sigma', z ? T('القاعدة', 'The rule', '规则') : T('القانون المستخدم', 'The law used', '所用公式'), law);
    const quick = row('bolt', T('أسرع طريقة في الاختبار', 'The fastest way in the test', '考场最快方法'), x && x.quick ? '<p>' + R(L(x.quick), q) + '</p>' : tip || '<p>' + R(lines[lines.length - 1] || '', q) + '</p>', 'q') + lawRow + row('clock', T('الوقت المناسب', 'Time to aim for', '建议用时'), '<p>' + time + '</p>');
    const full = (given || ask ? '<div class="ss-2">' + row('list', T('المعطيات', 'Given', '已知'), given) + row('target', T('المطلوب', 'Required', '所求'), ask) + '</div>' : '') +
      (c ? row('bulb', T('الفكرة الأساسية', 'The key idea', '核心考点'), '<p>' + esc(L(c.n)) + '</p>') : '') + lawRow +
      row('help', z ? T('كيف تعرف أنها هذه القاعدة؟', 'How do you know it is this rule?', '怎样判断用这条规则？') : T('لماذا هذا القانون؟', 'Why this law?', '为什么用这个公式？'), reason(q, x, c).slice(0, tip ? 1 : 2).map(y => '<p>' + R(y, q) + '</p>').join('')) +
      row('check', T('الحل خطوة بخطوة', 'Step by step', '逐步解答'), steps) +
      (x && x.quick ? row('bolt', T('طريقة الاختبار السريعة', 'Quick way in the test', '考场速解'), '<p>' + R(L(x.quick), q) + '</p>', 'q') : '') +
      row('alert', T('الخطأ الشائع', 'Common mistake', '常见错误'), mistake(x, c) ? '<p>' + R(mistake(x, c), q) + '</p>' : '') +
      row('flag', T('قاعدة سهلة للحفظ', 'Easy rule to remember', '记忆口诀'), tip);
    const pre = c && c.pre ? c.pre.map(id => C().byId(id)).filter(Boolean) : [];
    const deep = (c ? '<div data-deep="' + c.id + '"><p class="muted">' + T('جارٍ التحميل…', 'Loading…', '加载中…') + '</p></div>' : '') +
      (c && c.f && c.f.length ? row('sigma', z ? T('القاعدة وصيغها', 'The rule and its forms', '规则及形式') : T('كل صيغ القانون', 'All forms of the law', '公式的各种形式'), lawHTML(q, null, c)) : '') +
      (c ? row('alert', T('أين يخطئ المتقدمون؟', 'Where good students still slip', '易错点'), '<p>' + R(L(c.m), q) + '</p>') : '') +
      (pre.length ? row('route', T('أفكار تُبنى عليها هذه الفكرة', 'Ideas this one is built on', '前置考点'), '<p>' + pre.map(y => '<a class="pill" href="#/concept/' + y.id + '">' + esc(L(y.n)) + '</a>').join(' ') + '</p>') : '');
    const pan = { quick, full, deep }, uid = 'sl' + Math.random().toString(36).slice(2, 8);
    return '<div class="sol ss-all"><h4>✦ ' + M().t('solution') + ' — ' + M().t('answer') + ': <span style="font-family:var(--font-en)">' + L8[q.a] + '</span></h4>' + optionsHTML(q, x, pick) +
      '<div class="lv-t no-print" role="tablist" aria-label="' + T('مستوى الشرح', 'Level of explanation', '讲解层次') + '">' + LV.map(y => '<button type="button" role="tab" id="' + uid + y[0] + '" data-lv="' + y[0] + '" aria-selected="' + (y[0] === now) + '" aria-controls="' + uid + 'p' + y[0] + '"' + (y[0] === now ? '' : ' tabindex="-1"') + '><span aria-hidden="true">' + y[1] + '</span> ' + y[2]() + '</button>').join('') + '</div>' +
      LV.map(y => '<div class="lv-p" role="tabpanel" id="' + uid + 'p' + y[0] + '" aria-labelledby="' + uid + y[0] + '" data-lvp="' + y[0] + '"' + (y[0] === now ? '' : ' hidden') + '>' + pan[y[0]] + '</div>').join('') +
      '<dl class="ss-meta">' + [[T('الوقت المتوقع', 'Expected time', '建议用时'), time], [T('الصعوبة (تقدير داخلي)', 'Difficulty (our estimate)', '难度（内部评估）'), level(q.d)], [T('الدرس', 'Lesson', '课程'), l ? '<a href="#/lesson/' + l.id + (q.k ? '?k=' + q.k : '') + '">' + esc(L(l.title)) + '</a>' : '—'], [T('الفكرة', 'Concept', '考点'), c ? '<a href="#/concept/' + c.id + '">' + esc(L(c.n)) + '</a>' : '—'], [T('المصدر والنوع', 'Source and type', '来源与类型'), esc(kind) + (x && x.name ? ' · ' + esc(L(x.name)) : '')], [T('علاقته بغيره', 'Next to other questions', '与其他题的关系'), esc(C().className(C().classOf(q.id)) || '—')], [T('التحقق', 'Verification', '核验'), ver + T(' (مراجعة آلية)', ' (automatic review)', '（自动核验）') + (c && c.rv ? '<br><b>' + T('قيد المراجعة: الفكرة غير مذكورة في نص منهج CSCA المنشور، فالسؤال للتدريب الإضافي ولا يُحسب ضمن المعتمد.', 'Under review: this idea is not named in the published CSCA syllabus, so the question is extra practice and is not counted as approved.', '待审核：公布的CSCA大纲未列出该考点，本题仅作补充练习，不计入已核准题目。') + '</b>' : '')]].map(z => '<div><dt>' + z[0] + '</dt><dd>' + z[1] + '</dd></div>').join('') + '</dl></div>';
  }
  /* the tabs work after the solution is in the page */
  function wire(n, q) {
    const tabs = [...n.querySelectorAll('[data-lv]')], c = conceptOf(q);
    const fill = () => { const d = n.querySelector('[data-deep]'); if (!d || d._f || !c) return; d._f = 1; CSCA.deep().then(() => { const w = CSCA.DEEP[c.id]; d.innerHTML = w ? row('network', T('من أين جاءت الفكرة؟ ومتى لا تصح؟', 'Where it comes from, and when it fails', '来源与适用条件'), '<p>' + R(w[lg() === 'ar' ? 0 : lg() === 'zh' ? 2 : 1], q) + '</p>') : ''; }).catch(() => { d._f = 0; d.innerHTML = '<p class="muted">' + T('يحتاج هذا الجزء إلى اتصال في المرة الأولى.', 'This part needs a connection the first time.', '首次查看需要联网。') + '</p>'; }); };
    const set = (k, f) => { tabs.forEach(b => { const on = b.dataset.lv === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && f) b.focus(); }); n.querySelectorAll('[data-lvp]').forEach(d => { d.hidden = d.dataset.lvp !== k; }); if (k === 'deep') fill(); };
    tabs.forEach((b, i) => { b.onclick = () => { try { localStorage.setItem('meep:solLv', b.dataset.lv); } catch (e) { } set(b.dataset.lv); }; b.onkeydown = e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!s) return; e.preventDefault(); const j = (i + (lg() === 'ar' ? -s : s) + tabs.length) % tabs.length; set(tabs[j].dataset.lv, 1); }; });
    if (lvNow() === 'deep') fill();
  }

  /* ------------------------------------------------ another question of the pattern */
  let need = null;
  const studio = () => need || (need = CSCA.need({ ch: ['studio'] }).catch(e => { need = null; throw e; }));
  const S = () => window.MEEP_STUDIO, F = () => window.MEEP_FORMS;
  /* a bank question keeps only the name of its idea; the studio needs the whole recipe, rebuilt from the id */
  function full(q) { if (q.gen && q.gen.o) return q; let z = null; if (/^F-/.test(q.id)) z = F().byId(q.id); else if (/^S-/.test(q.id)) z = S().byId(q.id); if (z) return z; const c = conceptOf(q); return c && S().has(c.id) ? S().make(c.id) : null; }
  const REV = ['need', 'case', 'result', 'rearr', 'geq'];
  const formOf = q => (q.gen && q.gen.f) || (/^F-[a-z]-[a-z]+\.[a-z0-9-]+?-[0-9a-z]-([a-z]+)\d/.exec(q.id) || [])[1] || '';
  function pool(q, used) {
    const c = conceptOf(q); if (!c) return []; const ans = M().data().ans || {};
    return c.qs.map(x => M().QBY[x[0]]).filter(z => z && z.id !== q.id && !used[z.id] && !(C().sameText && C().sameText(z.id, q.id)) && !z.passage).map(z => ({ z, r: (ans[z.id] ? 0 : 3) + (E().EXPECT_MS && ans[z.id] && !ans[z.id][0] ? 1 : 0) + Math.random() })).sort((a, b) => b.r - a.r).map(x => x.z);
  }
  /* kind → a question or null; a real question of the bank is preferred, then one built on the device */
  function find(q, kind, used) {
    const P = pool(q, used), d = q.d || 2, fam = fams(q), first = f => P.find(f) || null, made = z => { if (!z || used[z.id]) return null; M().QBY[z.id] = z; return z; };
    const from = f => studio().then(() => { const b = full(q); if (!b) return null; for (let i = 0; i < 4; i++) { const z = made(f(b)); if (z) return z; } return null; }).catch(() => null);
    if (kind === 'same') { const f = first(z => fam && fams(z) !== fam && z.d === d) || first(z => z.d === d) || first(() => 1); return Promise.resolve(f); }
    if (kind === 'easier') { const f = P.filter(z => z.d < d).sort((a, b) => a.d - b.d)[0]; return f ? Promise.resolve(f) : from(b => b.gen.f ? null : S().change(b, 'easier')).then(z => z || first(z => z.d <= d)); }
    if (kind === 'harder') { const f = P.filter(z => z.d > d).sort((a, b) => a.d - b.d)[0]; return f ? Promise.resolve(f) : from(b => b.gen.f ? F().other(b, 'hard') : S().change(b, 'harder')); }
    if (kind === 'data') { const f = fam && first(z => fams(z) === fam); return f ? Promise.resolve(f) : from(b => b.gen.f ? F().other(b, 'same') : S().change(b, 'num')); }
    if (kind === 'rev') { const f = first(z => REV.includes(formOf(z)) && formOf(z) !== formOf(q)); return f ? Promise.resolve(f) : from(b => b.gen.f ? F().other(b, 'rev') : S().can(b).rev ? S().change(b, 'rev') : null); }
    if (kind === 'exam') return Promise.resolve(first(z => isEx(z)) || first(z => z.d >= 2));
    if (kind === 'top') { const f = first(z => z.d === 4) || first(z => z.d === 3 && d < 3); return f ? Promise.resolve(f) : from(b => S().can(b).merge2 && !b.gen.f ? S().change(b, 'merge2') : F().other(b, 'hard')); }
    return Promise.resolve(null);
  }
  const DNA = [
    ['same', 'cards', () => T('تدرّب على نفس الفكرة', 'Practise the same idea', '练习同一考点')], ['easier', 'chevdown', () => T('سؤال أسهل', 'Easier question', '更简单')], ['harder', 'trend', () => T('سؤال أصعب', 'Harder question', '更难')],
    ['data', 'refresh', () => T('نفس الفكرة بمعطيات مختلفة', 'Same idea, other data', '同考点换数据')], ['rev', 'replay', () => T('سؤال عكسي', 'Reversed question', '逆向提问')], ['exam', 'cap', () => T('سؤال مشابه للاختبار', 'Exam-like question', '仿真考题')],
    ['top', 'trophy', () => T('تحدّي نفس الفكرة', 'Challenge on this idea', '考点挑战')], ['lesson', 'book', () => T('شرح الدرس المرتبط', 'The linked lesson', '相关课程讲解')], ['law', 'sigma', () => T('راجع القانون المستخدم', 'Review the law', '复习所用公式')]
  ];
  const NONE = { easier: ['هذا أسهل مستوى متوفر لهذه الفكرة.', 'This is the easiest level available for this idea.', '该考点已是最低难度。'], harder: ['لا يوجد سؤال أصعب لهذه الفكرة الآن.', 'There is no harder question for this idea yet.', '该考点暂无更难的题。'], rev: ['لا يمكن عكس سؤال هذه الفكرة.', 'A question on this idea cannot be reversed.', '该考点的题无法逆向。'] };
  function dna(q, foot, o) {
    const box = document.createElement('div'); box.className = 'dna'; const used = Object.assign({ [q.id]: 1 }, o && o.used), c = conceptOf(q);
    box.innerHTML = '<p class="dna-h"><b>' + ic('network') + ' ' + T('أتقن الفكرة لا السؤال', 'Master the idea, not the question', '掌握考点，而非记住题目') + '</b>' + (c ? ' <small class="muted">' + esc(L(c.n)) + '</small>' : '') + '</p><div class="dna-b" role="group">' + DNA.filter(b => q.s !== 'chinese' || !['rev'].includes(b[0])).map(b => '<button type="button" class="qx-b" data-k="' + b[0] + '">' + ic(b[1]) + '<span>' + (b[0] === 'law' && q.s === 'chinese' ? T('راجع القاعدة', 'Review the rule', '复习规则') : b[2]()) + '</span></button>').join('') + '</div><p class="st-msg" role="status"></p><div class="dna-o"></div>';
    foot.appendChild(box); const msg = box.querySelector('.st-msg'), out = box.querySelector('.dna-o'); let busy = false, tm;
    const say = s => { msg.textContent = s; clearTimeout(tm); tm = setTimeout(() => { msg.textContent = ''; }, 7000); };
    box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      if (k === 'lesson') { location.hash = '#/lesson/' + q.l + (q.k ? '?k=' + q.k : ''); return; }
      if (k === 'law') { const was = out.dataset.k === 'law'; out.innerHTML = ''; out.dataset.k = was ? '' : 'law'; if (!was) out.innerHTML = '<div class="card dna-law">' + lawHTML(q, info(q), c) + (c ? reason(q, info(q), c).map(z => '<p>' + R(z, q) + '</p>').join('') + '<p><b>' + T('انتبه: ', 'Watch out: ', '注意：') + '</b>' + R(mistake(info(q), c), q) + '</p><a href="#/concept/' + c.id + '">' + T('صفحة الفكرة كاملة', 'Full concept page', '考点页面') + '</a>' : '') + '</div>'; return; }
      if (busy) return; busy = true; b.classList.add('on');
      find(q, k, used).then(z => {
        busy = false; b.classList.remove('on'); if (!box.isConnected) return; if (!z) return say(T.apply(null, NONE[k] || ['لا يوجد سؤال آخر مختلف لهذه الفكرة الآن.', 'There is no other different question for this idea yet.', '该考点暂无其他不同题目。']));
        used[z.id] = 1; out.dataset.k = k; out.innerHTML = '<p class="dna-l"><b>' + ic(b.querySelector('svg') ? DNA.find(y => y[0] === k)[1] : 'cards') + ' ' + b.textContent + '</b></p>'; const w = document.createElement('div'); w.className = 'card dna-q'; w.appendChild(M().questionCard(z, { num: '•', chain: used, bare: 0 })); out.appendChild(w); w.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    });
  }

  /* ------------------------------------------------ after a mistake: explain → easier → three similar → harder → retest */
  function repair(q, foot) {
    const c = conceptOf(q); if (!c) return; const w = document.createElement('div'); w.className = 'rep'; foot.insertBefore(w, foot.querySelector('.dna'));
    const more = pool(q, { [q.id]: 1 }), n = Math.min(8, more.length), at = (E().nbList({}).find(e => e.id === q.id) || {}).due;
    w.innerHTML = '<p>' + ic('route') + ' <b>' + T('المهارة التي تحتاج تدريبًا: ', 'The skill to work on: ', '需要加强的技能：') + esc(L(c.n)) + '</b></p><p class="muted">' + T('سنشرحها ببساطة، ثم سؤال أسهل، ثم ثلاثة أسئلة من الفكرة نفسها، ثم سؤال أصعب إن أتقنت.', 'We explain it simply, then an easier question, three on the same idea, and a harder one if you do well.', '先简单讲解，再做一道较易题，然后三道同考点题，掌握后再做一道更难的题。') + (at ? ' ' + T('ويعود هذا السؤال في مراجعتك المجدولة خلال يوم.', 'This question returns in your scheduled review within a day.', '本题一天内会进入你的计划复习。') : '') + '</p><div class="row"><button type="button" class="btn sm" data-go>' + T('أصلح الفكرة الآن', 'Fix the idea now', '现在补上') + '</button>' + (n >= 5 ? '<button type="button" class="btn ghost sm" data-many>' + T(N(n) + ' أسئلة من نفس المهارة', n + ' questions on this skill', n + '道同技能题') + '</button>' : '') + '</div><div class="rep-o"></div>';
    const many = w.querySelector('[data-many]'); if (many) many.onclick = () => { M().setSession(C().pick(c, n)); location.hash = '#/practice?ids=1&n=' + n + '&t=' + Date.now().toString(36); };
    w.querySelector('[data-go]').onclick = e => {
      e.target.closest('.row').remove(); const o = w.querySelector('.rep-o'), used = { [q.id]: 1 }; let stage = 'easier', ok3 = 0, k3 = 0, easy = 0;
      o.insertAdjacentHTML('beforeend', '<div class="card dna-law"><b>' + T('الفكرة ببساطة', 'The idea, simply', '简单讲解') + '</b>' + lawHTML(q, info(q), c) + reason(q, info(q), c).map(z => '<p>' + R(z, q) + '</p>').join('') + '<p><b>' + T('الخطأ المعتاد: ', 'Usual mistake: ', '常见错误：') + '</b>' + R(mistake(info(q), c), q) + '</p></div>');
      const label = () => stage === 'easier' ? T('سؤال أسهل', 'An easier question', '较易题') : stage === 'similar' ? T('سؤال من الفكرة نفسها ' + N(k3 + 1) + ' من ' + N(3), 'Same idea, ' + (k3 + 1) + ' of 3', '同考点题 ' + (k3 + 1) + '/3') : T('سؤال أصعب', 'A harder question', '更难的题');
      const end = good => { o.insertAdjacentHTML('beforeend', '<p class="rep-e">' + ic(good ? 'check' : 'refresh') + ' ' + (good ? T('أحسنت. الإتقان يُحسب من أسئلة مختلفة في أيام مختلفة، لذلك سنعيد اختبارك لاحقًا.', 'Well done. Mastery counts only from different questions on different days, so you will be tested again later.', '很好。掌握度要由不同日期的不同题目来判断，之后会再次测验。') : T('الفكرة ما زالت تحتاج تثبيتًا: راجع الدرس ثم أعد المحاولة، وسنعيد السؤال في المراجعة القادمة.', 'The idea still needs work: review the lesson and try again; the question returns in your next review.', '该考点仍需巩固：复习课程后再试，下次复习会再次出现。') + ' <a href="#/lesson/' + q.l + '">' + T('افتح الدرس', 'Open the lesson', '打开课程') + '</a>') + '</p>'); };
      const step = () => {
        find(q, stage === 'similar' ? 'same' : stage, used).then(z => {
          if (!o.isConnected) return; if (!z) { if (stage === 'easier') { stage = 'similar'; return step(); } return end(ok3 >= 2); }
          used[z.id] = 1; const d = document.createElement('div'); d.className = 'card dna-q'; d.innerHTML = '<p class="dna-l"><b>' + label() + '</b></p>';
          d.appendChild(M().questionCard(z, { num: '•', bare: 1, onAnswer: ok => {
            if (stage === 'easier') { easy++; if (ok || easy >= 2) stage = 'similar'; } else if (stage === 'similar') { k3++; if (ok) ok3++; if (k3 >= 3) { if (ok3 < 2) return end(false); stage = 'harder'; } } else return end(ok);
            const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.style.marginTop = '12px'; b.textContent = T('التالي', 'Next', '下一题'); b.onclick = () => { b.remove(); step(); }; d.appendChild(b);
          } })); o.appendChild(d); d.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        });
      }; step();
    };
  }
  window.MEEP_IDEA = { load, solution, wire, whyNot, linesOf, parts, dna, repair, conceptOf, info, fits, reason, lawHTML, level, find, full, studio };
})();
