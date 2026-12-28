/* CSCA Academy — the tutor of the open question. Everything it says comes from the reviewed solution of the question, the
   notes of its concept, the lesson and the word bank, or is calculated here; nothing is made up by a language model.
   It works without a connection once the subject is saved on the device. */
(function () {
  'use strict';
  const M = () => window.MEEP, C = () => window.MEEP_CONCEPTS, I = () => window.MEEP_IDEA, ic = n => window.ICO ? ICO(n) : '';
  const lg = () => M().prefs().lang || 'ar', T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e, N = x => M().N(x), L = o => M().L(o), esc = s => M().esc(s), L8 = 'ABCDEFGH';
  const R = (s, q) => M().R(s, q.s === 'chinese' ? 'none' : M().ctxOf(q)), P = (s, q) => '<p>' + R(s, q) + '</p>', h = s => '<p><b>' + s + '</b></p>';
  const ready = q => CSCA.need({ ch: ['idea', 'concepts'] }).then(() => q ? I().load(q) : C().load());
  const facts = q => { const x = I().info(q), c = I().conceptOf(q); return { x, c, ls: I().linesOf(q), p: x && x.given && x.given.length ? null : I().parts(q) }; };
  const givens = (q, f) => f.x && f.x.given && f.x.given.length ? '<ul>' + f.x.given.map(g => '<li>' + R((L(g.n) ? L(g.n) + ': ' : '') + '$' + g.sym + '=' + String(g.t).replace(/^\$|\$$/g, '') + '$', q) + '</li>').join('') + '</ul>' : f.p && f.p.given ? P(f.p.given, q) : '';
  const asked = (q, f) => f.x && f.x.ask ? P(L(f.x.ask), q) : f.p && f.p.ask ? P(f.p.ask, q) : '';
  /* the tip belongs to the idea, not to this very question, so it is shown under that name */
  const tip = (c, q) => c ? '<p class="muted">' + ic('bulb') + ' ' + T('نصيحة عامة لأسئلة «', 'General tip for “', '“') + esc(L(c.n)) + T('»: ', '” questions: ', '”类题的通用技巧：') + R(L(c.t), q) + '</p>' : '';
  const answer = q => '<p>' + T('الإجابة: ', 'Answer: ', '答案：') + '<b>' + L8[q.a] + '</b> ' + M().optText(q.o[q.a], q) + '</p>';

  /* ------------------------------------------------ 1. "I don't understand": one small step at a time */
  function parts(q, f) {
    const c = f.c, z = q.s === 'chinese', out = [], g = givens(q, f), a = asked(q, f), law = I().lawHTML(q, f.x, c), why = I().reason(q, f.x, c)[0];
    if (g) out.push([T('ماذا يعطينا السؤال؟', 'What does the question give?', '题目给了什么？'), g]);
    if (a) out.push([T('ماذا يريد منا؟', 'What does it ask for?', '要求什么？'), a]);
    if (c) out.push([T('كيف نعرف الفكرة؟', 'How do we recognise the idea?', '怎样识别考点？'), '<p><b>' + esc(L(c.n)) + '</b></p>' + (I().fits(f.x, c) ? P(L(c.r), q) : '')]);
    if (law) out.push([z ? T('القاعدة', 'The rule', '规则') : T('القانون ولماذا هو', 'The law and why this one', '公式及理由'), law + (why && !(c && why === L(c.r)) ? P(why, q) : '')]);
    f.ls.forEach((l, i) => out.push([T('الخطوة ', 'Step ', '步骤 ') + N(i + 1) + T(' من ', ' of ', ' / ') + N(f.ls.length), P(l, q)]));
    out.push([T('وصلنا', 'There we are', '得出答案'), answer(q)]); return out;
  }
  async function notGot(k) {
    const { q, say, chips } = k; await ready(q); const f = facts(q), ps = parts(q, f); let i = 0;
    say(T('لا بأس. نمشي خطوة واحدة في كل مرة، وتخبرني أين توقفت.', 'No problem. One step at a time, and you tell me where it stops making sense.', '没关系，我们一步一步来，你告诉我哪里卡住了。'));
    const next = () => { const p = ps[i++]; say(h(p[0]) + p[1]); if (i >= ps.length) return k.home(); chips([[T('فهمت، التالي', 'Got it, next', '懂了，下一步'), next], [T('لم أفهم هذه الخطوة', 'This step is not clear', '这一步不懂'), stuck], [T('كل الأزرار', 'All buttons', '全部选项'), k.home]]); };
    const stuck = () => { // another way to say the same step: the idea of the lesson, then a number that can be asked about
      const c = f.c, l = (window.LESSONS || {})[q.l] || {}, ki = l.ki ? L(l.ki) || [] : []; let t = '';
      const at = i - (ps.length - 1 - f.ls.length); if (at > 0 && at <= f.ls.length && c) t = P(L(c.t), q) + (ki[0] ? P(ki[0], q) : ''); else t = (l.lead ? P(L(l.lead), q) : '') + (c ? P(L(c.t), q) : '');
      say(h(T('بصيغة أخرى', 'Said another way', '换个说法')) + (t || P(L(c ? c.m : ''), q)));
      chips([[T('فهمت، التالي', 'Got it, next', '懂了，下一步'), next], [T('من أين جاء رقم هنا؟', 'Where does a number come from?', '数字从哪来？'), () => numbers(k)], [T('أعطني مثالًا محلولًا', 'Show a solved example', '看例题'), () => example(k)], [T('كل الأزرار', 'All buttons', '全部选项'), k.home]]);
    };
    if (window.CSCA && !(window.LESSONS || {})[q.l]) CSCA.need({ ch: ['les-' + q.s] }).catch(() => { }); next();
  }

  /* ------------------------------------------------ 2. simpler */
  async function simpler(k) {
    const { q, say } = k; await ready(q); const f = facts(q), c = f.c, g = givens(q, f), a = asked(q, f), law = I().lawHTML(q, f.x, c), li = [];
    if (g) li.push('<b>' + T('نكتب ما نعرفه', 'Write down what we know', '写出已知') + '</b>' + g); if (a) li.push('<b>' + T('ونحدد المطلوب', 'and what is asked', '明确所求') + '</b>' + a);
    if (law) li.push('<b>' + (q.s === 'chinese' ? T('نتذكر القاعدة', 'Remember the rule', '想起规则') : T('نختار قانونًا يجمع المعروف مع المطلوب', 'Pick the law that joins the known and the asked', '选联系已知与所求的公式')) + '</b>' + law);
    li.push('<b>' + T('ثم نحسب', 'Then work it out', '然后计算') + '</b>' + f.ls.map(l => P(l, q)).join('')); say('<ol>' + li.map(x => '<li>' + x + '</li>').join('') + '</ol>' + answer(q) + tip(c, q));
  }

  /* ------------------------------------------------ 3. where a number comes from */
  const math = s => (String(s).match(/\$[^$]*\$/g) || []).map(x => x.slice(1, -1)), strip = s => s.replace(/\\u\{[^}]*\}/g, ' ').replace(/\\times\s*10\^\{?-?\d+\}?/g, ' ').replace(/[_^](?:\{[^{}]*\}|\\?[A-Za-z0-9]+)/g, ' ').replace(/\\(?:circ|text|mathrm)\b(?:\{[^}]*\})?/g, ' ');
  const nums = s => { s = String(s); const plain = s.replace(/\$[^$]*\$/g, ' '); return [...math(s).map(strip), plain].join(' ; ').match(/\d+(?:\.\d+)?/g) || []; };
  function origin(n, q, f) {
    const x = f.x, g = x && (x.given || []).find(z => nums('$' + String(z.t).replace(/\$/g, '') + '$').includes(n));
    if (g) return T('هذا الرقم معطى في السؤال: ', 'This number is given in the question: ', '这是题目给出的：') + R((L(g.n) ? L(g.n) + ' ' : '') + '$' + g.sym + '=' + String(g.t).replace(/^\$|\$$/g, '') + '$', q);
    if (nums(L(q.q)).includes(n)) return T('هذا الرقم مكتوب في نص السؤال نفسه.', 'This number is written in the question itself.', '这个数写在题干中。');
    for (let i = 0; i < f.ls.length; i++) for (const m of math(f.ls[i])) {
      const seg = m.split(/(?<![<>\\!])=|\\approx|\\Rightarrow/); for (let j = 1; j < seg.length; j++) if (nums('$' + seg[j] + '$')[0] === n && nums('$' + seg[j] + '$').length === 1 && seg[j - 1].trim()) return T('هذا ناتج الحساب في الخطوة ', 'This is the result worked out in step ', '这是第') + N(i + 1) + T(': ', ': ', '步算出的：') + R('$' + seg[j - 1].trim() + '=' + seg[j].trim() + '$', q);
    }
    const laws = ((x && x.law && x.law.length ? x.law : f.c ? f.c.f : []) || []).find(z => nums('$' + z + '$').includes(n)); if (laws) return T('هذا الرقم جزء ثابت من القانون نفسه: ', 'This number is a fixed part of the law: ', '这个数是公式中的固定系数：') + R('$' + laws + '$', q);
    const K = { '9.8': 'g', '10': 'g', '22.4': 'V_m', '6.02': 'N_A', '8.31': 'R' }, at = f.ls.findIndex(l => nums(l).includes(n));
    if (K[n] && f.ls.some(l => l.includes(K[n]))) return T('هذه قيمة ثابت معروف: ', 'This is the value of a known constant: ', '这是已知常数：') + R('$' + K[n] + '$', q);
    return at >= 0 ? T('يظهر أول مرة في الخطوة ', 'It first appears in step ', '首次出现在第') + N(at + 1) + T('، حيث يُستخدم هكذا: ', ', used like this: ', '步，用法如下：') + '<br>' + R(f.ls[at], q) : T('لم أجد هذا الرقم في الحل.', 'I could not find this number in the solution.', '解析中没有这个数。');
  }
  async function numbers(k) {
    const { q, say } = k; await ready(q); const f = facts(q), all = [...new Set(f.ls.flatMap(nums))].slice(0, 18);
    if (!all.length) return say(T('لا توجد أرقام في حل هذا السؤال.', 'The solution of this question has no numbers.', '本题解析中没有数字。'));
    const d = say(h(T('اختر الرقم الذي تسأل عنه:', 'Choose the number you mean:', '选择你想问的数字：')) + '<div class="row tu-n" style="gap:6px;flex-wrap:wrap">' + all.map(n => '<button type="button" class="pill num" data-n="' + n + '" dir="ltr">' + N(n) + '</button>').join('') + '</div>');
    d.querySelectorAll('[data-n]').forEach(b => b.onclick = () => say('<p><b class="num" dir="ltr">' + N(b.dataset.n) + '</b></p><p>' + origin(b.dataset.n, q, f) + '</p>'));
  }

  /* ------------------------------------------------ 4. why this law · 5. why my answer is wrong · 6. a hint only */
  async function whyLaw(k) {
    const { q, say } = k; await ready(q); const f = facts(q), law = I().lawHTML(q, f.x, f.c); if (!law && !f.c) return say(T('هذا السؤال يُحل مباشرة دون قانون.', 'This question needs no law.', '本题无需公式。'));
    const d = say(law + I().reason(q, f.x, f.c).map(y => P(y, q)).join('') + (f.c ? '<div data-dp></div>' : ''));
    if (f.c) CSCA.deep().then(() => { const w = CSCA.DEEP[f.c.id]; if (w) d.querySelector('[data-dp]').innerHTML = h(T('من أين جاء ومتى لا يصح؟', 'Where it comes from, and when it fails', '来源与适用条件')) + P(w[lg() === 'ar' ? 0 : lg() === 'zh' ? 2 : 1], q); }).catch(() => { });
  }
  async function whyWrong(k) {
    const { q, say } = k, sel = k.sel(); if (sel == null) return say(T('أجب عن السؤال أولًا، ثم أخبرك بسبب الخطأ. إن أردت بداية فقط فاضغط «تلميح فقط».', 'Answer the question first, then I can tell you what went wrong. For a start only, press “Just a hint”.', '请先作答，我再告诉你错因。只想要思路请点“只给提示”。'));
    if (sel === q.a) return say(ic('check') + ' ' + T('إجابتك صحيحة. إن أردت أن تتأكد أنك أتقنت الفكرة فاضغط «اختبرني في نفس الفكرة».', 'Your answer is right. To make sure you own the idea, press “Test me on the same idea”.', '你答对了。想确认掌握考点，请点“同考点测试”。'));
    await ready(q); const f = facts(q), w = I().whyNot(q, f.x, sel);
    say('<p>🔴 ' + T('اخترت ', 'You chose ', '你选了 ') + '<b>' + L8[sel] + '</b> ' + M().optText(q.o[sel], q) + '</p>' + (w ? P(w, q) : P(L(f.c ? f.c.m : ''), q)) + '<p>🟢 ' + T('الصحيح ', 'The right one is ', '正确答案 ') + '<b>' + L8[q.a] + '</b> ' + M().optText(q.o[q.a], q) + '</p>' + f.ls.map(l => P(l, q)).join(''));
  }
  async function hint(k) {
    const { q, say, st } = k; await ready(q); const f = facts(q), c = f.c, a = [];
    if (c && I().fits(f.x, c)) a.push(P(L(c.r), q)); const g = givens(q, f); if (g && !a.length) a.push(h(T('ابدأ بكتابة المعطيات:', 'Start by writing the givens:', '先写出已知：')) + g);
    const law = I().lawHTML(q, f.x, c); if (law) a.push(h(q.s === 'chinese' ? T('القاعدة:', 'The rule:', '规则：') : T('ستحتاج هذا القانون:', 'You will need this law:', '你需要这个公式：')) + law);
    if (c) a.push(h(T('انتبه:', 'Watch out:', '注意：')) + P(L(c.m), q)); if (f.ls.length > 1) a.push(h(T('أول خطوة فقط:', 'The first step only:', '仅第一步：')) + P(f.ls[0], q));
    const n = st.hint = (st.hint || 0) + 1; if (n > a.length) return say(T('هذه كل التلميحات. جرّب الآن أن تحل، ثم اضغط «لم أفهم» إن بقيت متوقفًا.', 'Those are all the hints. Try it now; press “I don’t understand” if you are still stuck.', '提示已全部给出。先试一试，仍不会再点“没懂”。'));
    say(h(T('تلميح ', 'Hint ', '提示 ') + N(n) + ' / ' + N(a.length)) + a[n - 1] + '<p class="muted">' + T('لم أكشف الإجابة. اضغط الزر مرة أخرى لتلميح أقوى.', 'I did not give the answer. Press again for a stronger hint.', '未透露答案，再点一次可获得更强提示。') + '</p>');
  }

  /* ------------------------------------------------ 7. in Chinese · 8. the terms */
  async function chinese(k) {
    const { q, say } = k; await ready(q); const f = facts(q), c = f.c, r = s => MathR.renderText(String(s || ''), { lang: 'zh', ctx: q.s === 'chinese' ? 'none' : M().ctxOf(q) }), x = f.x;
    say('<div dir="ltr" lang="zh" class="zh"><p>' + r(q.q.zh || q.q.en) + '</p>' + (c ? '<p><b>考点：</b>' + r(c.n.zh) + '。' + r(c.r.zh) + '</p>' : '') + '<ol>' + String((q.e && (q.e.zh || q.e.en)) || '').split('\n').filter(Boolean).map(l => '<li>' + r(l) + '</li>').join('') + '</ol>' + (x && x.why && k.sel() != null && k.sel() !== q.a && x.why[k.sel()] ? '<p>🔴 ' + L8[k.sel()] + '：' + r(x.why[k.sel()].zh || x.why[k.sel()]) + '</p>' : '') + '<p><b>答案：' + L8[q.a] + '</b></p></div>');
  }
  /* the words of the subject first, then the general dictionary (in a science question 运动 is motion, not sport) */
  function termsIn(s, sub) {
    const W = window.WORDBANK || {}, a = (W[sub] || []).concat(...Object.keys(W).filter(k => k !== sub).map(k => W[k]).filter(Array.isArray)), z = ((window.ZH || {}).words || []).map(w => [w[3], w[2], w[0], w[1]]), d = (window.ZH_DICT || []).map(w => [w[2], w[3], w[0], w[1]]);
    const all = new Map(); [a, sub === 'chinese' ? z : d, sub === 'chinese' ? d : z].forEach((l, r) => l.forEach(w => { if (/^[\u4e00-\u9fff]{2,}$/.test(w[2]) && !all.has(w[2])) all.set(w[2], [w[0], w[1], w[2], w[3], r]); }));
    let t = String(s); const out = []; [...all.values()].sort((x, y) => y[2].length - x[2].length).forEach(w => { if (t.includes(w[2])) { out.push(w); t = t.split(w[2]).join('·'); } });
    return out.sort((x, y) => x[4] - y[4]).slice(0, 12).sort((x, y) => String(s).indexOf(x[2]) - String(s).indexOf(y[2]));
  }
  async function translate(k) {
    const { q, say } = k; await CSCA.need({ words: true, ch: ['zh', 'zhread'] }); const s = [q.q.zh].concat(q.o.map(o => o && o.zh || ''), (q.e || {}).zh || '').join(' '), w = termsIn(s, q.s);
    if (!w.length) return say(T('لم أجد في السؤال مصطلحات من قائمة المنصة. جرّب «اقرأه بالصينية» تحت السؤال واضغط على أي كلمة.', 'No terms of our word list are in this question. Try “Read it in Chinese” under the question and tap any word.', '本题没有词库中的术语。可点题目下的“中文阅读”并点按任意词。'));
    const py = M().prefs().py !== 0; say(h(T('مصطلحات هذا السؤال', 'Terms of this question', '本题术语')) + '<ul class="tu-t">' + w.map(z => '<li><span class="zh" lang="zh">' + esc(z[2]) + '</span> ' + (py ? '<span class="py" dir="ltr">' + esc(z[3]) + '</span>' : '') + ' — ' + esc(lg() === 'ar' ? z[0] + ' · ' + z[1] : z[1]) + '</li>').join('') + '</ul>');
  }

  /* ------------------------------------------------ 9. solved example · 10. test me · 11. another way · 12. faster */
  const pack = k => (k.st.used = k.st.used || { [k.q.id]: 1 });
  async function another(k, kinds) { const u = pack(k); await ready(k.q); const l = M().CUR.lessonById[k.q.l]; if (l) await CSCA.need({ units: [l.u] }).catch(() => { }); for (const kd of kinds) { const z = await I().find(k.q, kd, u); if (z) { u[z.id] = 1; await I().load(z); return z; } } return null; }
  async function example(k) {
    const z = await another(k, ['data', 'same', 'easier']); if (!z) return k.say(T('لا يوجد مثال آخر لهذه الفكرة الآن.', 'There is no other example of this idea yet.', '该考点暂无其他例题。')); const f = facts(z);
    k.say(h(T('مثال محلول على الفكرة نفسها', 'A solved example of the same idea', '同考点例题')) + P(L(z.q), z) + '<ol>' + f.ls.map(l => '<li>' + R(l, z) + '</li>').join('') + '</ol>' + answer(z) + '<p><a href="#/q/' + esc(z.id) + '">' + T('افتح السؤال', 'Open the question', '打开此题') + '</a></p>');
  }
  async function test(k) {
    const z = await another(k, ['same', 'data', 'rev', 'harder']); if (!z) return k.say(T('أنهيت أسئلة هذه الفكرة المتاحة.', 'You have used all available questions of this idea.', '该考点的题已用完。'));
    const d = k.say(h(T('سؤال على الفكرة نفسها', 'A question on the same idea', '同考点题'))); const card = M().questionCard(z, { num: '?' }); card.classList.add('in-asst'); d.appendChild(card); d.scrollIntoView({ block: 'nearest' });
  }
  async function otherWay(k) {
    const { q, say } = k; await ready(q); const f = facts(q), x = f.x, w = q.o.map((o, i) => i === q.a ? null : I().whyNot(q, x, i)); let s = '';
    if (x && x.quick && L(x.quick) !== f.ls.join('\n')) s += h(T('الطريقة الثانية: المختصرة', 'Second way: the short one', '方法二：简捷法')) + P(L(x.quick), q);
    if (w.filter(Boolean).length >= 2) s += h(T(s ? 'الطريقة الثالثة: الاستبعاد' : 'طريقة أخرى: الاستبعاد', s ? 'Third way: elimination' : 'Another way: elimination', s ? '方法三：排除法' : '另一方法：排除法')) + '<ul>' + w.map((y, i) => y ? '<li><b>' + L8[i] + '</b> ✗ ' + R(y, q) + '</li>' : '').join('') + '</ul><p>' + T('يبقى ', 'What is left is ', '剩下 ') + '<b>' + L8[q.a] + '</b>.</p>';
    say(s || T('لا توجد طريقة ثانية مكتوبة لهذا السؤال. جرّب «لم أفهم» لنمشي في الحل خطوة خطوة.', 'No second way is written for this question. Try “I don’t understand” to go step by step.', '本题暂无第二种方法，可点“没懂”逐步讲解。'));
  }
  async function faster(k) {
    const { q, say } = k; await ready(q); const f = facts(q), c = f.c, t = q.sc || (q.gen && q.gen.secs) || Math.round((MEEP_ENGINE.EXPECT_MS[q.s] || 75000) / 1000);
    say((f.x && f.x.quick ? P(L(f.x.quick), q) : '') + (!(f.x && f.x.quick) ? h(T('اختصر الحل إلى سطره الحاسم:', 'Cut the solution to its deciding line:', '抓住关键一步：')) + P(f.ls[f.ls.length - 1] || '', q) : '') + tip(c, q) + '<p class="muted">' + ic('clock') + ' ' + T('الوقت المناسب لهذا السؤال: ', 'Time to aim for: ', '建议用时：') + N(t) + T(' ثانية', ' s', ' 秒') + '</p>');
  }

  /* ------------------------------------------------ the buttons, and the same requests written in words */
  const B = [
    ['got', () => T('لم أفهم', 'I don’t understand', '没懂'), notGot, /لم افهم|ما فهمت|مافهمت|مش فاهم|don'?t (?:get|understand)|not clear|confus|不懂|没懂|不明白/],
    ['simple', () => T('اشرح بأسلوب أبسط', 'Explain more simply', '讲得更简单'), simpler, /ابسط|بسط|simpl|简单/],
    ['num', () => T('من أين أتى هذا الرقم؟', 'Where does this number come from?', '这个数从哪来？'), numbers, /من اين (?:اتي|جاء|اتى)|كيف جاء|هذا الرقم|where .*(?:from|number)|这个数|哪来/],
    ['law', () => T('لماذا استخدمنا هذا القانون؟', 'Why this law?', '为什么用这个公式？'), whyLaw, /لماذا .*قانون|ليش .*قانون|why .*(?:law|formula)|为什么用|公式/],
    ['wrong', () => T('لماذا إجابتي خاطئة؟', 'Why is my answer wrong?', '我为什么错了？'), whyWrong, /(?:اجابتي|جوابي|خطا|غلط)|why .*wrong|my (?:answer|mistake)|错/],
    ['hint', () => T('أعطني تلميحًا فقط', 'Just a hint', '只给提示'), hint, /تلميح|hint|提示/],
    ['zh', () => T('اشرح بالصينية', 'Explain in Chinese', '用中文讲解'), chinese, /بالصيني|in chinese|用中文/],
    ['terms', () => T('ترجم المصطلحات', 'Translate the terms', '翻译术语'), translate, /مصطلح|ترجم|terms|translat|术语|翻译/],
    ['ex', () => T('أعطني مثالًا مشابهًا', 'A similar example', '类似例题'), example, /مثال(?!ي)|example|例(?!函数)/],
    ['test', () => T('اختبرني في نفس الفكرة', 'Test me on the same idea', '同考点测试'), test, /اختبرني|سؤال مشابه|test me|similar question|测试|再来一题/],
    ['way', () => T('حل بطريقة أخرى', 'Solve it another way', '换种方法'), otherWay, /طريقه اخر|another way|other way|differently|别的方法|换.*方法/],
    ['fast', () => T('طريقة أسرع للاختبار', 'A faster way for the test', '考场速解'), faster, /اسرع|سريع|fast|quick|short ?cut|速解|更快/]
  ];
  const norm = s => String(s || '').toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/’/g, "'");
  const run = (f, k) => Promise.resolve(f(k)).catch(e => { console.error(e); k.say(T('تعذّر التحميل. تحقّق من الاتصال، أو نزّل المادة من الإعدادات لتعمل دون إنترنت.', 'Could not load. Check your connection, or save the subject in Settings to use it offline.', '加载失败。请检查网络，或在设置中下载该科目离线使用。')); });
  const buttons = k => B.map(b => [b[1](), () => run(b[2], k)]);
  const intent = (t, k) => { const b = B.find(x => x[3].test(norm(t))); if (!b) return false; run(b[2], k); return true; };

  /* ------------------------------------------------ free questions: a calculation, a law with numbers, then the closest ideas of the syllabus */
  function calc(t) {
    const X = window.MEEP_EXPR, s = String(t).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/×/g, '*').replace(/÷/g, '/').replace(/٫/g, '.').replace(/[=؟?]\s*$/, '').replace(/^\s*(?:احسب|كم يساوي|calculate|what is|计算)\s*/i, '').trim();
    if (!X || !/\d/.test(s) || !/[+\-*/^(]|sqrt|√|sin|cos|tan|log|ln/.test(s) || /[\u0600-\u06ff\u4e00-\u9fff=]/.test(s) || /[a-z]/i.test(s.replace(/sqrt|sin|cos|tan|log|ln|pi/g, ''))) return null;
    try { const v = X.ev(X.parse(s.replace(/√/g, 'sqrt')), {}); return isFinite(v) ? [s, +v.toPrecision(10)] : null; } catch (e) { return null; }
  }
  const equation = t => { const V = window.MEEP_SOLVE; if (!V || !/=|<|>|≤|≥/.test(t)) return null; try { const e = V.findEq(t).sort((a, z) => z.src.length - a.src.length).find(x => x.vars.length === 1 && x.vars[0].length === 1 && x.n.k === 'rel'); return e ? V.solveEq(e) : null; } catch (x) { return null; } };
  let MODEL = null;
  const model = () => MODEL ? Promise.resolve(MODEL) : fetch(CSCA.M.match).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(m => MODEL = m);
  /* small talk and question words say nothing about the idea */
  const STOPQ = /(^|\s)(?:ما|ماذا|ماهو|هو|هي|كيف|حالك|متى|اين|لماذا|ليش|من|اليوم|الان|اشرح|شرح|لي|وضح|عرف|تعريف|الفرق|بين|اختبار|csca|قل|اريد|ممكن|لو|سمحت|what|is|are|the|how|do|does|i|you|me|a|an|of|to|tell|explain|please|today|between|difference|and|when|why|who|define|show|about|can|give)(?=\s|$|[؟?,.])/g;
  const clean = t => { let s = norm(t).replace(/متتالي/g, 'متتابع').replace(/حمض و ?ال?قاعده/, 'احماض وقواعد').replace(/حمض وال?قاعده/, 'احماض وقواعد').replace(/([\u0621-\u064a])\s*[؟?]/g, '$1'); for (let i = 0; i < 2; i++) s = s.replace(STOPQ, '$1'); return s.replace(/什么是|怎么样|怎么|今天|天气|请|解释|讲解|一下|是什么/g, ' '); };
  /* names students use that the concept titles do not carry */
  const ALIAS = [[/اوم|ohm|欧姆/, 'p-circuit.combine'], [/احماض وقواعد|acids? and bases?|酸碱/, 'c-acid.acid'], [/عدسه|عدسات|lens|透镜/, 'p-geo.lens'], [/سنيل|snell/, 'p-geo.refract'], [/لوشاتلي|le chatelier|勒夏特列/, 'c-rate.shift'], [/سقوط حر|السقوط الحر|free fall|自由落体/, 'p-kin.fall'], [/نيوتن الثالث|third law|第三定律/, 'p-newton.pairs'], [/نيوتن الاول|first law of motion|第一定律/, 'p-newton.inertia'], [/جيب التمام|law of (?:sines|cosines)|正弦定理|余弦定理/, 'm-trigid.triangle'], [/لوغاريتم|logarithm|对数/, 'm-explog.rules'], [/^\s*(?:المشتقه|مشتقه|اشتقاق|derivative|导数)\s*$/, 'm-deriv.rules'], [/ph(?![a-z])|هيدروجيني/, 'c-acid.ph'], [/تصادم|collision|碰撞/, 'p-mom.conserve']];
  /* the closest ideas for a text, or [] when the match is too weak to trust: a name that says the same counts most */
  async function near(text) { await CSCA.need({ ch: ['solve', 'concepts'] }); await C().load(); const m = await model(), D = C().data().c, MT = window.MEEP_MATCH, t = clean(text); if (!t.trim()) return []; const r = MT.rank(m, t), B = MT.bag(t), nm = new Array(D.length).fill(0), cur = M().CUR.lessonById;
    D.forEach((c, i) => { ['ar', 'en', 'zh'].forEach(l => { const s = MT.sim(B, MT.bag(norm(c.n[l]))), z = cur[c.l] ? MT.sim(B, MT.bag(norm(cur[c.l].title[l]))) * 0.7 : 0; nm[i] = Math.max(nm[i], s, z); }); }); const sc = new Array(D.length).fill(0); r.forEach(x => { sc[x[0]] = x[1]; });
    const best = Math.max(...nm); if (best < 0.45 && !ALIAS.some(z => z[0].test(t)) && (r.hit < 3 || r.hit / Math.max(1, r.all) < 0.5 || r[0][1] < 200)) return []; const al = ALIAS.filter(z => z[0].test(t)).map(z => z[1]), a = sc.map((x, i) => [i, x + 700 * nm[i] * (nm[i] >= 0.45) + (al.includes(D[i].id) ? 500 : 0)]).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]); return a.slice(0, 3).filter(x => x[1] > a[0][1] * 0.6).map(x => D[x[0]]); }
  async function free(text, say) {
    await CSCA.need({ ch: ['expr'] }); const v = calc(text); if (v) { say('<p dir="ltr" class="num">' + esc(v[0]) + ' = <b>' + esc(String(v[1])) + '</b></p>'); return true; }
    await CSCA.need({ ch: ['solve', 'concepts'] }); const eq = equation(text); if (eq) { say(h(T('الحل خطوة خطوة:', 'Step by step:', '逐步求解：')) + '<ol>' + eq.steps.map(s => '<li>' + M().R(L(s), 'math') + '</li>').join('') + '</ol>'); return true; }
    if (/^[\u4e00-\u9fff]{1,6}$/.test(text.trim())) { await CSCA.need({ words: true, ch: ['zh', 'zhread'] }); const w = termsIn(text.trim(), ''); if (w.length) say(w.map(z => '<span class="zh" lang="zh" style="font-size:20px">' + esc(z[2]) + '</span> <span class="py" dir="ltr">' + esc(z[3]) + '</span> — ' + esc(lg() === 'ar' ? z[0] + ' · ' + z[1] : z[1])).join('<br>')); if (w.length === 1 && w[0][2] === text.trim()) return true; }
    const cs = await near(text); if (!cs.length) return false; const c = cs[0], q = { s: c.s, l: c.l }, RR = s => M().R(s, c.s === 'chinese' ? 'none' : (M().CUR.lessonById[c.l].ctx || { math: 'math', physics: 'phys', chemistry: 'chem' }[c.s]));
    const V = window.MEEP_SOLVE; let sol = ''; if (V && c.s !== 'chinese') { const b = V.bestLaw(text, cs.map(x => x.id)); if (b && !b.part) { const r = V.solveLaw(b.t, b.vals, b.ask); if (r && r.steps) sol = h(T('حسبت لك بالأرقام التي كتبتها:', 'Worked out with your numbers:', '用你给的数据计算：')) + r.steps.map(s => '<p>' + RR(L(s)) + '</p>').join(''); } }
    say(sol + '<p><b><a href="#/concept/' + c.id + '">' + esc(L(c.n)) + '</a></b></p>' + (c.f && c.f.length ? (c.s === 'chinese' ? '<p class="zh" lang="zh">' + c.f.map(z => esc(z.replace(/\\ /g, ' '))).join('　') + '</p>' : '<div class="asst-f">' + c.f.slice(0, 4).map(z => '<div>' + RR('$' + z + '$') + '</div>').join('') + '</div>') : '') + '<p>' + RR(L(c.r)) + '</p><p>' + RR(L(c.t)) + '</p><p class="muted">' + ic('alert') + ' ' + RR(L(c.m)) + '</p><p>' + '<a href="#/lesson/' + c.l + '">' + ic('book') + ' ' + esc(L(M().CUR.lessonById[c.l].title)) + '</a></p>' +
      (cs.length > 1 ? '<p class="muted">' + T('أو تقصد: ', 'Or did you mean: ', '或者是：') + cs.slice(1).map(x => '<a href="#/concept/' + x.id + '">' + esc(L(x.n)) + '</a>').join(' · ') + '</p>' : '')); return true;
  }
  /* what a language model may use: only the reviewed content, in English */
  function notes(q, cs) {
    const en = o => typeof o === 'string' ? o : (o && (o.en || o.zh)) || '', out = [], add = c => { out.push('Concept: ' + en(c.n) + '. Laws: ' + (c.f || []).join(' ; ') + '. How to recognise: ' + en(c.r) + ' Tip: ' + en(c.t) + ' Common mistake: ' + en(c.m)); const d = CSCA.DEEP && CSCA.DEEP[c.id]; if (d) out.push(d[1]); };
    if (q) { const x = I() && I().info(q), c = I() && I().conceptOf(q); if (c) add(c); if (x && x.why) x.why.forEach((w, i) => { if (w) out.push('Option ' + L8[i] + ' is wrong because: ' + en(w)); }); if (x && x.quick) out.push('Quick way: ' + en(x.quick)); } (cs || []).slice(0, 2).forEach(add); return out.join('\n').slice(0, 5000);
  }
  window.MEEP_TUTOR = { buttons, intent, free, notes, near, ready, origin, nums, calc, termsIn };
})();
