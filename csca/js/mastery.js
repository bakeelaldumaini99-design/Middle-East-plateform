/* CSCA Academy — Concept Mastery Lab: every concept in five levels (understand, apply, reverse, combine, race the clock),
   a likely cause for each mistake with its evidence, and a review of the finished concept after 1, 3, 7, 14 and 30 days.
   Questions come from the bank (by their class) and, where the bank has few, from the checked question studio.
   Record: MEEP.data().lab[concept] = { l:[time each level was passed], st, due, n, ok, last, t } */
(function () {
  'use strict';
  const M = () => window.MEEP, E = () => window.MEEP_ENGINE, C = () => window.MEEP_CONCEPTS, S = window.MEEP_STUDIO, U = () => window.MEEP_UI, ic = n => window.ICO ? ICO(n) : '';
  const lg = () => M().prefs().lang || 'ar', T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e, N = x => M().N(x), L = o => M().L(o), esc = s => M().esc(s), DAY = 86400000, now = () => Date.now();
  const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const db = () => { const d = E().ensure(); if (!d.lab || typeof d.lab !== 'object') d.lab = {}; return d.lab; }, rec = c => db()[c.id] || { l: [], st: 0, n: 0, ok: 0 };
  const put = (c, p) => { db()[c.id] = Object.assign({ l: [], st: 0, n: 0, ok: 0 }, db()[c.id], p, { last: now(), t: now() }); M().save(); };
  const passed = r => [0, 1, 2, 3, 4].filter(i => r.l[i]).length, full = r => passed(r) === 5, NEED = 3, MAXQ = 12;
  const LV = [
    ['bulb', () => T('الفهم', 'Understanding', '理解'), () => T('تتعرّف على الفكرة من نص السؤال وتختار قانونها، بلا حساب.', 'Recognise the idea from the question and choose its law, with no calculation.', '从题干认出考点并选出公式，不计算。')],
    ['play', () => T('التطبيق المباشر', 'Direct application', '直接应用'), () => T('أسئلة مباشرة: معطيات واضحة ومطلوب واحد.', 'Direct questions: clear givens, one unknown.', '直接题：已知明确，只求一个量。')],
    ['refresh', () => T('السؤال العكسي', 'Reverse question', '逆向题'), () => T('يُعطى الناتج ويُطلب أحد المعطيات، أو تأتي الفكرة بصياغة مختلفة.', 'The result is given and one of the givens is asked, or the idea comes in a different form.', '已知结果反求条件，或换一种问法。')],
    ['network', () => T('دمج الأفكار', 'Combining ideas', '综合运用'), () => T('سؤال يحتاج أكثر من فكرة، أو أسئلة مختلطة مع الأفكار المجاورة.', 'A question that needs more than one idea, or a mix with neighbouring ideas.', '需要多个考点，或与相邻考点混合。')],
    ['timer', () => T('تحدي الزمن', 'Time challenge', '限时挑战'), () => T('خمسة أسئلة بإيقاع الاختبار الرسمي، بلا تلميح حتى النهاية.', 'Five questions at the pace of the official exam, no feedback until the end.', '按正式考试节奏完成五题，结束后才给反馈。')]
  ];
  const name = c => esc(L(c.n)), sname = s => esc(L(M().SUBJ[s].name)), pace = c => (E().EXPECT_MS[c.s] || 75000) / 1000;
  const crumbs = x => '<div class="crumbs"><a href="#/home">' + M().t('home') + '</a> / ' + x + '</div>';
  const title = () => T('مختبر إتقان الأفكار', 'Concept Mastery Lab', '考点精通实验室');
  const tex = (f, c) => c.s === 'chinese' ? '<span class="zh" lang="zh" dir="ltr">' + esc(f.replace(/\\ /g, ' ')) + '</span>' : M().R('$' + f + '$', M().ctxOf({ s: c.s, l: c.l }));

  /* ---------------------------------------------------------------- which question suits which level */
  const reg = q => { M().QBY[q.id] = q; return q; }, hasT = c => S && S.has(c.id);
  function studio(c, kind) {
    if (!hasT(c)) return null; const L0 = S.TPL[c.id];
    for (let i = 0; i < 25; i++) {
      const ti = Math.floor(Math.random() * L0.length), t = L0[ti], a = t.R ? t.R.asks.length : (t.asks || 1), seed = Math.floor(Math.random() * 2e9); let q = null;
      if (kind === 'rev') { if (t.R ? a < 2 : !t.rev) continue; q = t.R ? S.make(c.id, { t: ti, seed, ask: 1 + Math.floor(Math.random() * (a - 1)) }) : (z => z && S.change(z, 'rev'))(S.make(c.id, { t: ti, seed })); }
      else if (kind === 'mix') { const z = S.make(c.id, { t: ti, seed }); q = z && S.can(z).merge2 ? S.change(z, 'merge2') : null; }
      else q = S.make(c.id, { t: ti, seed, ask: 0 });
      if (q) return reg(q);
    }
    return null;
  }
  /* bank questions of a concept for a level, unseen first; `mode` tells the student honestly what kind they are */
  function bank(c, lv, used) {
    const ans = M().data().ans || {}, cls = id => C().classOf(id), all = c.qs.map(x => M().QBY[x[0]]).filter(q => q && !used[q.id]);
    const rank = (list, f) => list.map(q => [q, (ans[q.id] ? 0 : 3) + (f ? f(q) : 0) + Math.random()]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    if (lv === 1) return rank(all.filter(q => (q.d || 2) <= 2 && !['reverse', 'multi'].includes(cls(q.id))), q => (q.d || 2) === 1 ? 2 : 0);
    if (lv === 2) { const r = all.filter(q => cls(q.id) === 'reverse'); return rank(r).concat(rank(all.filter(q => cls(q.id) === 'concept'), q => (q.d || 2) - 1)); }
    if (lv === 3) return rank(all.filter(q => cls(q.id) === 'multi')).concat(rank(all.filter(q => (q.d || 2) >= 3 && cls(q.id) !== 'multi')));
    return rank(all, q => q.src && q.src.k !== 'trial' ? 1 : 0);
  }
  function neighbour(c, used) { const ns = sh((c.pre || []).map(C().byId).concat(C().ofLesson(c.l)).filter(x => x && x !== c && x.q)); for (const n of ns) { const q = bank(n, 1, used)[0]; if (q) return [q, T('فكرة مجاورة: ' + L(n.n), 'Neighbouring idea: ' + L(n.n), '相邻考点：' + L(n.n))]; } return null; }
  /* when the bank has no question of that kind for the idea, another question of the same idea, and the student is told so */
  const plain = (c, s, take) => { const q = bank(c, 4, s.used).sort((a, z) => (z.d || 2) - (a.d || 2))[0]; return q ? take(q, T('سؤال آخر على الفكرة: لا يوجد من هذا النوع المزيد', 'Another question on the idea: no more of this kind', '本考点的其他题：此类题已用完')) : null; };
  function nextQ(c, lv, s) {
    const k = s.k++, b = bank(c, lv, s.used), cl = q => C().classOf(q.id), take = (q, why) => { if (!q) return null; s.used[q.id] = 1; return { q, why }; };
    if (lv === 2) { if (b[0] && cl(b[0]) === 'reverse' && (k % 2 === 0 || !hasT(c))) return take(b[0], T('سؤال عكسي من البنك', 'A reverse question from the bank', '题库逆向题')); const g = studio(c, 'rev'); if (g && !s.used[g.id]) return take(g, T('سؤال عكسي مولّد ومفحوص حسابيًا', 'A generated reverse question, checked by calculation', '生成的逆向题（已计算校验）')); return b[0] && take(b[0], cl(b[0]) === 'reverse' ? T('سؤال عكسي من البنك', 'A reverse question from the bank', '题库逆向题') : T('الفكرة نفسها بصياغة مختلفة', 'The same idea asked differently', '同一考点的不同问法')) || plain(c, s, take); }
    if (lv === 3) { if (b[0] && cl(b[0]) === 'multi') return take(b[0], T('سؤال متعدد الأفكار من البنك', 'A multi-idea question from the bank', '题库综合题')); const g = k % 2 === 0 && studio(c, 'mix'); if (g && !s.used[g.id]) return take(g, T('سؤال مولّد يدمج فكرتين، مفحوص حسابيًا', 'A generated question that joins two ideas, checked by calculation', '生成的双考点题（已计算校验）')); if (k % 2 && b[0]) return take(b[0], T('أصعب أسئلة هذه الفكرة', 'The hardest questions on this idea', '本考点较难题')); const n = neighbour(c, s.used); if (n) return take(n[0], n[1]); return b[0] ? take(b[0], T('أصعب أسئلة هذه الفكرة', 'The hardest questions on this idea', '本考点较难题')) : plain(c, s, take); }
    if (b[0]) return take(b[0], ''); const g = studio(c, ''); return g && !s.used[g.id] ? take(g, T('سؤال مولّد ومفحوص حسابيًا', 'A generated question, checked by calculation', '生成题（已计算校验）')) : null;
  }

  /* ---------------------------------------------------------------- a mistake: likely cause, its evidence, what to do */
  const CN = k => { const x = (window.MEEP_CATS || []).find(z => z[0] === k); return x ? L(x[1]) : k; };
  function evidence(q, sel, ms, k) {
    const s = Math.round(ms / 1000), w = '«' + (typeof q.o[sel] === 'object' ? L(q.o[sel]) : q.o[sel]) + '»';
    return { time: T('أخذ السؤال ' + N(s) + ' ثانية، أكثر من ضعف إيقاع الاختبار.', 'It took ' + s + ' s, more than twice the exam pace.', '用时' + s + '秒，超过考试节奏的两倍。'),
      read: ms < 7000 ? T('أجبت خلال ' + N(s) + ' ثوانٍ فقط.', 'You answered in only ' + s + ' s.', '仅用' + s + '秒作答。') : T('اخترت رقمًا من المعطيات، أو في السؤال كلمة نفي.', 'You chose a number from the givens, or the question has a negative word.', '选了题中的已知数，或题中有否定词。'),
      sign: T('خيارك يساوي الجواب الصحيح بإشارة معاكسة.', 'Your choice is the right answer with the opposite sign.', '你的选项与正确答案符号相反。'), unit: T('الفرق بين خيارك والجواب الصحيح معامل تحويل وحدة (١٠ أو ٦٠ أو ٣٫٦…).', 'Your choice differs from the answer by a unit factor (10, 60, 3.6…).', '与正确答案相差单位换算倍数（10、60、3.6…）。'),
      calc: T('خيارك قريب من الجواب الصحيح: الطريقة غالبًا سليمة والحساب فيه خطأ.', 'Your choice is close to the answer: the method is probably right, the arithmetic is not.', '选项接近正确答案：方法可能对，计算有误。'), law: T('خيارك يخالف الجواب بمعامل ثابت أو بفرق كبير، وهذا ما يعطيه قانون آخر أو معامل ناقص.', 'Your choice is off by a constant factor or by a lot, as another law or a missing factor would give.', '相差固定倍数或差距较大，常因用错公式或漏掉系数。'),
      lang: T('السؤال كله بالصينية، والمفردات هي الاحتمال الأول.', 'The question is entirely in Chinese, so vocabulary is the first suspect.', '全中文题，词汇是首要可能。') }[k] || '';
  }
  function diagnose(q, sel, ms, box) {
    const k = E().cause(q, sel, ms) || 'concept', ev = evidence(q, sel, ms, k), w = document.createElement('div'); w.className = 'ml-dx';
    w.innerHTML = '<b>' + ic('search') + ' ' + (ev ? T('السبب المحتمل: ', 'Likely cause: ', '可能原因：') + esc(CN(k)) : T('لا يوجد دليل كافٍ على السبب', 'Not enough evidence for the cause', '暂无足够证据判断原因')) + '</b><p>' + (ev || T('خيارك لا يكشف وحده سبب الخطأ. أنت أعلم: ما الذي حدث؟', 'Your choice alone does not show why. You know best: what happened?', '仅凭选项看不出原因。你最清楚：哪里出错了？')) + '</p>' +
      '<div class="ml-ca" role="group" aria-label="' + T('سبب الخطأ', 'Cause of the mistake', '错误原因') + '">' + (window.MEEP_CATS || []).slice(1).map(c => '<button type="button" data-k="' + c[0] + '" aria-pressed="' + (ev && c[0] === k) + '"' + (ev && c[0] === k ? ' class="on"' : '') + '>' + esc(L(c[1])) + '</button>').join('') + '</div><p class="ml-tr"></p>';
    const tr = z => { w.querySelector('.ml-tr').innerHTML = '<a href="#/remedy?c=' + z + '">' + ic('target') + ' ' + T('تدريب مناسب لهذا السبب', 'Practice for this cause', '针对该原因的练习') + '</a> · <a href="#/notebook">' + T('السؤال محفوظ في دفتر أخطائك', 'The question is in your notebook', '已存入错题本') + '</a>'; };
    if (ev) tr(k);
    w.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { w.querySelectorAll('[data-k]').forEach(z => { z.classList.toggle('on', z === b); z.setAttribute('aria-pressed', z === b); }); E().nbSet(q.id, { tag: b.dataset.k }); tr(b.dataset.k); });
    box.appendChild(w);
  }

  /* ---------------------------------------------------------------- level 1: recognise the idea, choose its law */
  function recognise(c, i) {
    const all = C().all().filter(x => x.q && x.s === c.s && x.l !== c.l), R = (s, q) => M().R(s, q ? M().ctxOf(q) : c.s === 'chinese' ? 'none' : M().ctxOf({ s: c.s, l: c.l }));
    const three = f => { const out = [], seen = new Set([f(c)]); for (const x of sh(all.slice())) { const k = f(x); if (!k || seen.has(k)) continue; seen.add(k); out.push(x); if (out.length === 3) break; } return out; };
    if (i % 2 && c.f.length && c.s !== 'chinese') { const o = sh([c].concat(three(x => x.f.some(z => c.f.includes(z)) ? '' : x.f[0]))); return { ask: T('أي قانون تستعمل في هذه الحالة؟', 'Which law do you use in this case?', '此时用哪个公式？'), stem: R(L(c.r)), o: o.map(x => tex(x.f[0], x)), a: o.indexOf(c), why: '<p>' + R(L(c.r)) + '</p>' + C().laws(c) }; }
    const qs = sh(c.qs.map(x => M().QBY[x[0]]).filter(q => q && (q.d || 2) <= 2)), q = qs[0] || M().QBY[(c.qs[0] || [])[0]]; if (!q) return null;
    const o = sh([c].concat(three(x => L(x.n)))); return { ask: T('ما الفكرة التي يختبرها هذا السؤال؟ لا تحلّه.', 'Which idea does this question test? Do not solve it.', '这道题考查哪个考点？不用计算。'), stem: q.s === 'chinese' ? '<span class="zh" lang="zh">' + M().R(q.q.zh || L(q.q), 'none') + '</span>' : M().R(L(q.q), M().ctxOf(q)), o: o.map(x => name(x)), a: o.indexOf(c), why: '<p>' + R(L(c.r)) + '</p>' };
  }

  /* ---------------------------------------------------------------- one level: until three right answers in a row */
  const chain = (n, need) => '<span class="ml-ch" role="img" aria-label="' + n + ' / ' + need + '">' + Array.from({ length: need }, (x, i) => '<i class="' + (i < n ? 'on' : '') + '"></i>').join('') + '</span>';
  function train(v, c, lv, review) {
    const s = { used: {}, k: 0, n: 0, ok: 0, run: 0, bad: 0 }, back = '#/mastery?c=' + c.id;
    const head = () => crumbs('<a href="#/mastery">' + title() + '</a> / <a href="' + back + '">' + name(c) + '</a>') + '<div class="ml-hd"><div><small>' + (review ? T('مراجعة مجدولة', 'Scheduled review', '计划复习') : T('المستوى ', 'Level ', '第') + N(lv + 1) + (lg() === 'zh' ? ' 级' : '')) + '</small><h1>' + ic(review ? 'refresh' : LV[lv][0]) + ' ' + (review ? name(c) : LV[lv][1]()) + '</h1></div><div class="ml-st">' + (review ? '<b class="num">' + N(s.n) + ' / ' + N(3) + '</b>' : chain(s.run, NEED) + '<small>' + T('ثلاث إجابات صحيحة متتالية', 'three right in a row', '连续答对三题') + '</small>') + '</div></div>';
    const done = good => {
      const r = rec(c); if (review) return reviewed(good);
      if (good) { const l = r.l.slice(); l[lv] = now(); const p = { l, n: r.n + s.n, ok: r.ok + s.ok }; if (full({ l }) && !r.due) Object.assign(p, { st: 0, due: now() + DAY }); put(c, p); } else put(c, { n: r.n + s.n, ok: r.ok + s.ok });
      const nr = rec(c), nx = [0, 1, 2, 3, 4].find(i => !nr.l[i]);
      v.innerHTML = head() + '<div class="card ml-end"><div class="ml-big ' + (good ? 'ok' : '') + '">' + ic(good ? 'check' : 'book') + '</div><h2>' + (good ? T('أتقنت هذا المستوى', 'Level passed', '本级通过') : T('توقّف هنا وراجع الشرح', 'Pause here and read the explanation', '先停一下，看看讲解')) + '</h2><p>' + T('أجبت عن ' + N(s.n) + ' أسئلة، منها ' + N(s.ok) + ' صحيحة.', s.n + ' answered, ' + s.ok + ' right.', '共答' + s.n + '题，对' + s.ok + '题。') + ' ' + (good ? (nx == null ? T('أنهيت المستويات الخمسة. نعود إلى الفكرة غدًا، ثم بعد ٣ و٧ و١٤ و٣٠ يومًا.', 'All five levels are done. The idea returns tomorrow, then after 3, 7, 14 and 30 days.', '五级全部完成。明天复习，之后第3、7、14、30天再复习。') : '') : T('لم تتحقق ثلاث إجابات صحيحة متتالية بعد. اقرأ الدرس ثم أعد المستوى بأسئلة أخرى.', 'Three right answers in a row were not reached yet. Read the lesson, then try the level again with other questions.', '尚未连续答对三题。先看课程，再用其他题重试。')) + '</p><div class="row">' + (good ? (nx == null ? '<a class="btn gold" href="#/mastery">' + T('أفكار أخرى', 'More ideas', '其他考点') + '</a>' : '<a class="btn gold" href="' + back + '&l=' + (nx + 1) + '">' + T('التالي: ', 'Next: ', '下一级：') + LV[nx][1]() + '</a>') : '<a class="btn gold" href="#/lesson/' + c.l + '">' + ic('book') + ' ' + T('افتح الدرس', 'Open the lesson', '打开课程') + '</a><button type="button" class="btn ghost" id="mlAg">' + T('أعد المستوى', 'Try the level again', '重试本级') + '</button>') + '<a class="btn ghost" href="' + back + '">' + T('مستويات الفكرة', 'Levels of this idea', '考点各级') + '</a></div></div>';
      const ag = v.querySelector('#mlAg'); if (ag) ag.onclick = () => { train(v, c, lv); scrollTo(0, 0); };
    };
    const reviewed = () => {
      const r = rec(c), st = r.st || 0, ok = s.ok; let ns = st, l = r.l.slice(), msg;
      if (ok === 3) { ns = st + 1; msg = T('ثلاث من ثلاث: الفكرة ثابتة.', 'Three out of three: the idea has stayed.', '三题全对：记得很牢。'); } else if (ok === 2) msg = T('اثنتان من ثلاث: نعيد الموعد نفسه.', 'Two out of three: the same interval again.', '三题对两题：保持相同间隔。'); else { ns = 0; l[1] = 0; msg = T('الفكرة ضعفت: أعد مستوى التطبيق المباشر، وسنراجعها غدًا.', 'The idea has weakened: redo the direct level; it returns tomorrow.', '有所遗忘：请重做直接应用级，明天再复习。'); }
      const fin = ns >= E().SRS.length; put(c, { st: ns, l, due: fin ? 0 : now() + E().SRS[ns] * DAY, fin: fin ? now() : 0, n: r.n + s.n, ok: r.ok + s.ok });
      v.innerHTML = head() + '<div class="card ml-end"><div class="ml-big ' + (ok > 1 ? 'ok' : '') + '">' + ic(ok > 1 ? 'check' : 'refresh') + '</div><h2>' + N(ok) + ' / ' + N(3) + '</h2><p>' + msg + ' ' + (fin ? T('أكملت جدول المراجعة كله.', 'You finished the whole review schedule.', '已完成全部复习计划。') : T('المراجعة القادمة بعد ' + N(E().SRS[ns]) + ' يوم.', 'Next review in ' + E().SRS[ns] + ' day(s).', E().SRS[ns] + '天后再次复习。')) + '</p><div class="row"><a class="btn gold" href="#/mastery">' + title() + '</a><a class="btn ghost" href="' + back + '">' + T('مستويات الفكرة', 'Levels of this idea', '考点各级') + '</a></div></div>';
    };
    const step = () => {
      if (review ? s.n >= 3 : s.run >= NEED) return done(true); if (!review && s.n >= MAXQ) return done(false);
      if (lv === 0 && !review) return recog();
      const x = nextQ(c, review ? 1 + s.n % 3 : lv, s); if (!x) return review ? (s.n ? reviewed() : done(false)) : done(false);
      v.innerHTML = head() + (x.why ? '<p class="ml-why">' + ic('info') + ' ' + esc(x.why) + '</p>' : '') + '<div id="mlQ"></div><div id="mlD"></div><div class="qnav"><span></span><button type="button" class="btn" id="mlN" disabled>' + M().t('next') + '</button></div>';
      const t0 = now(), nb = v.querySelector('#mlN'), card = M().questionCard(x.q, { num: s.n + 1, bare: 1, onAnswer: ok => { s.n++; if (ok) { s.ok++; s.run++; s.bad = 0; } else { s.run = 0; s.bad++; diagnose(x.q, card._sel, now() - t0, v.querySelector('#mlD')); if (s.bad === 2) v.querySelector('#mlD').insertAdjacentHTML('beforeend', '<p class="ml-hlp">' + ic('book') + ' ' + T('خطآن متتاليان: ', 'Two misses in a row: ', '连续两次出错：') + '<a href="#/concept/' + c.id + '">' + T('اقرأ ملخص الفكرة ثم أكمل', 'read the idea summary, then go on', '先看考点小结再继续') + '</a></p>'); } nb.disabled = false; const h = v.querySelector('.ml-st'); if (h && !review) h.querySelector('.ml-ch').outerHTML = chain(s.run, NEED); } });
      v.querySelector('#mlQ').appendChild(card); nb.onclick = () => { step(); scrollTo(0, 0); };
    };
    const recog = () => {
      const x = recognise(c, s.k++); if (!x) return done(false);
      v.innerHTML = head() + '<div class="qcard ml-rc"><p class="ml-ask"><b>' + x.ask + '</b></p><div class="qtext">' + x.stem + '</div><div class="opts">' + x.o.map((o, i) => '<button type="button" class="opt" data-i="' + i + '"><span class="L">' + 'ABCD'[i] + '</span><span>' + o + '</span></button>').join('') + '</div><div class="ml-an" role="status"></div></div><div class="qnav"><span></span><button type="button" class="btn" id="mlN" disabled>' + M().t('next') + '</button></div>';
      v.querySelectorAll('.opt').forEach(b => b.onclick = () => { const ok = +b.dataset.i === x.a; v.querySelectorAll('.opt').forEach((z, i) => { z.disabled = true; if (i === x.a) z.classList.add('ok'); }); if (!ok) b.classList.add('no'); s.n++; if (ok) { s.ok++; s.run++; } else s.run = 0; v.querySelector('.ml-ch').outerHTML = chain(s.run, NEED); v.querySelector('.ml-an').innerHTML = '<span class="verdict ' + (ok ? 'ok' : 'no') + '">' + ic(ok ? 'check' : 'x') + ' ' + M().t(ok ? 'correct' : 'wrong') + '</span><p><b>' + T('كيف تعرف الفكرة؟', 'How to recognise it', '如何识别') + '</b></p>' + x.why; const nb = v.querySelector('#mlN'); nb.disabled = false; nb.onclick = () => { step(); scrollTo(0, 0); }; });
    };
    step();
  }

  /* ---------------------------------------------------------------- level 5: five questions against the clock */
  function race(v, c) {
    const s = { used: {}, k: 0 }, qs = []; while (qs.length < 5) { const x = nextQ(c, qs.length % 4 === 3 ? 2 : 4, s) || nextQ(c, 1, s); if (!x) break; qs.push(x.q); }
    const back = '#/mastery?c=' + c.id, lim = Math.round(qs.length * pace(c)), need = Math.ceil(qs.length * 0.8), sel = [], ms = []; let i = 0, left = lim, tm = 0, t0 = 0;
    const head = () => crumbs('<a href="#/mastery">' + title() + '</a> / <a href="' + back + '">' + name(c) + '</a>');
    if (qs.length < 3) { v.innerHTML = head() + '<div class="card"><p>' + T('لا تتوفر أسئلة كافية لهذه الفكرة الآن.', 'There are not enough questions for this idea now.', '该考点题目不足。') + '</p></div>'; return; }
    const mmss = x => Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0');
    v.innerHTML = head() + '<div class="card ml-end"><div class="ml-big">' + ic('timer') + '</div><h2>' + LV[4][1]() + '</h2><p>' + T(N(qs.length) + ' أسئلة في ' + mmss(lim) + ' دقيقة، وهو إيقاع الاختبار الرسمي. تنجح إذا أصبت ' + N(need) + ' منها قبل انتهاء الوقت.', qs.length + ' questions in ' + mmss(lim) + ', the pace of the official exam. You pass with ' + need + ' right before the time ends.', qs.length + '题，限时' + mmss(lim) + '，与正式考试节奏相同。规定时间内答对' + need + '题即通过。') + '</p><button type="button" class="btn gold" id="mlGo">' + ic('play') + ' ' + T('ابدأ', 'Start', '开始') + '</button></div>';
    const stop = () => { clearInterval(tm); tm = 0; }; M().setCleanup(stop);
    const end = () => {
      stop(); let ok = 0; qs.forEach((q, k) => { if (sel[k] == null) { E().onSkip(q); return; } const g = sel[k] === q.a; if (g) ok++; M().record(q, g, { sel: sel[k], ms: ms[k] || 0 }); });
      const r = rec(c), good = ok >= need, l = r.l.slice(); if (good) l[4] = now(); const p = { l, n: r.n + qs.length, ok: r.ok + ok }; if (full({ l }) && !r.due) Object.assign(p, { st: 0, due: now() + DAY }); put(c, p); const nx = [0, 1, 2, 3, 4].find(z => !rec(c).l[z]);
      v.innerHTML = head() + '<div class="card ml-end"><div class="ml-big ' + (good ? 'ok' : '') + '">' + ic(good ? 'check' : 'timer') + '</div><h2 class="num">' + N(ok) + ' / ' + N(qs.length) + '</h2><p>' + T('الوقت المستعمل ', 'Time used ', '用时 ') + '<span class="num" dir="ltr">' + mmss(lim - left) + ' / ' + mmss(lim) + '</span>. ' + (good ? (nx == null ? T('أنهيت المستويات الخمسة. نعود إلى الفكرة غدًا، ثم بعد ٣ و٧ و١٤ و٣٠ يومًا.', 'All five levels are done. The idea returns tomorrow, then after 3, 7, 14 and 30 days.', '五级全部完成。明天复习，之后第3、7、14、30天再复习。') : T('نجحت في تحدي الزمن. بقيت مستويات أخرى.', 'Time challenge passed. Other levels remain.', '限时挑战通过，还有其他级别。')) : T('لم تنجح هذه المرة. راجع الأسئلة أدناه ثم أعد التحدي بأسئلة أخرى.', 'Not this time. Look at the questions below, then try again with other ones.', '这次未通过。看看下面的题，再换题重试。')) + '</p><div class="row"><button type="button" class="btn gold" id="mlAg">' + T('تحدٍّ جديد', 'New challenge', '再来一次') + '</button><a class="btn ghost" href="' + back + '">' + T('مستويات الفكرة', 'Levels of this idea', '考点各级') + '</a></div></div><div id="mlR"></div>';
      v.querySelector('#mlAg').onclick = () => { race(v, c); scrollTo(0, 0); }; const R = v.querySelector('#mlR'); qs.forEach((q, k) => { const d = M().questionCard(q, { num: k + 1, bare: 1, review: { sel: sel[k] } }); d.style.marginTop = '14px'; R.appendChild(d); if (sel[k] != null && sel[k] !== q.a) diagnose(q, sel[k], ms[k] || 0, d); }); scrollTo(0, 0);
    };
    const show = () => {
      t0 = now(); v.innerHTML = head() + '<div class="ml-hd ml-race"><b class="num">' + N(i + 1) + ' / ' + N(qs.length) + '</b><div class="bar"><i style="width:' + left / lim * 100 + '%"></i></div><b class="num" id="mlT" dir="ltr" role="timer">' + mmss(left) + '</b></div><div id="mlQ"></div><div class="qnav"><button type="button" class="btn ghost" id="mlP"' + (i ? '' : ' disabled') + '>' + M().t('prev') + '</button><button type="button" class="btn" id="mlN">' + (i === qs.length - 1 ? T('إنهاء', 'Finish', '交卷') : M().t('next')) + '</button></div>';
      v.querySelector('#mlQ').appendChild(M().questionCard(qs[i], { num: i + 1, mock: { sel: sel[i], onSelect: x => { sel[i] = x; } } }));
      const leave = d => { ms[i] = (ms[i] || 0) + now() - t0; i += d; if (i >= qs.length) end(); else { show(); scrollTo(0, 0); } }; v.querySelector('#mlN').onclick = () => leave(1); v.querySelector('#mlP').onclick = () => leave(-1);
    };
    v.querySelector('#mlGo').onclick = () => { const till = now() + lim * 1000; tm = setInterval(() => { if (!v.isConnected) return stop(); left = Math.max(0, Math.round((till - now()) / 1000)); const x = v.querySelector('#mlT'); if (x) { x.textContent = mmss(left); x.classList.toggle('low', left < 30); v.querySelector('.ml-race .bar i').style.width = left / lim * 100 + '%'; } if (!left) { ms[i] = (ms[i] || 0) + now() - t0; end(); } }, 500); show(); scrollTo(0, 0); };
  }

  /* ---------------------------------------------------------------- the page of one concept */
  const when = t => { const d = Math.ceil((t - now()) / DAY); return d <= 0 ? T('اليوم', 'today', '今天') : d === 1 ? T('غدًا', 'tomorrow', '明天') : T('بعد ' + N(d) + ' أيام', 'in ' + d + ' days', d + '天后'); };
  function one(v, c) {
    const r = rec(c), n = passed(r), nx = [0, 1, 2, 3, 4].find(i => !r.l[i]), due = r.due && r.due <= now() + 3600000, m = C().mastery(c), back = '#/mastery?c=' + c.id;
    v.innerHTML = crumbs('<a href="#/mastery">' + title() + '</a> / <a href="#/subject/' + c.s + '">' + sname(c.s) + '</a>') +
      '<div class="hero cx-hero"><div class="row">' + C().clsChip(c) + C().stChip(m.st) + '</div><h1>' + name(c) + '</h1><p>' + esc(L(c.r)) + '</p><div class="row"><a class="btn gold" href="' + back + (due ? '&l=r' : '&l=' + ((nx == null ? 1 : nx) + 1)) + '">' + ic('target') + ' ' + (due ? T('راجع الفكرة الآن', 'Review the idea now', '现在复习') : T('تدرب حتى تتقن', 'Train until you master it', '练到精通')) + '</a><a class="btn line" href="#/concept/' + c.id + '">' + ic('book') + ' ' + T('شرح الفكرة', 'The idea explained', '考点讲解') + '</a></div></div>' +
      '<ol class="ml-lv">' + LV.map((x, i) => '<li class="card' + (r.l[i] ? ' ok' : i === nx ? ' cur' : '') + '"><span class="ml-n">' + (r.l[i] ? ic('check') : N(i + 1)) + '</span><div><b>' + x[1]() + '</b><p>' + x[2]() + '</p></div><a class="btn sm' + (i === nx ? '' : ' ghost') + '" href="' + back + '&l=' + (i + 1) + '">' + (r.l[i] ? T('أعد', 'Redo', '重做') : T('ابدأ', 'Start', '开始')) + '</a></li>').join('') + '</ol>' +
      '<div class="card ml-sr"><h2 class="h3">' + ic('refresh') + ' ' + T('المراجعة المتباعدة', 'Spaced review', '间隔复习') + '</h2><div class="ml-days">' + E().SRS.map((d, i) => '<span class="' + (i < (r.st || 0) || r.fin ? 'ok' : r.due && i === r.st ? 'cur' : '') + '"><b class="num">' + N(d) + '</b><small>' + T('يوم', 'd', '天') + '</small></span>').join('') + '</div><p class="muted">' + (r.fin ? T('أكملت جدول المراجعة.', 'Review schedule finished.', '复习计划已完成。') : r.due ? T('الموعد القادم: ', 'Next: ', '下次：') + '<b>' + when(r.due) + '</b>' : T('يبدأ الجدول بعد اجتياز المستويات الخمسة: ١ ثم ٣ ثم ٧ ثم ١٤ ثم ٣٠ يومًا.', 'It starts once the five levels are passed: 1, 3, 7, 14, then 30 days.', '通过五级后开始：第1、3、7、14、30天。')) + (r.n ? ' · ' + T('أجبت في المختبر عن ' + N(r.n) + '، منها ' + N(r.ok) + ' صحيحة.', r.n + ' answered in the lab, ' + r.ok + ' right.', '实验室共答' + r.n + '题，对' + r.ok + '题。') : '') + '</p></div>';
  }

  /* ---------------------------------------------------------------- the lab: due today, in progress, all concepts */
  function lab(v, params) {
    const all = C().all().filter(c => c.q), R = db(), mine = all.filter(c => R[c.id]), due = mine.filter(c => R[c.id].due && R[c.id].due <= now() + 3600000), prog = mine.filter(c => !full(R[c.id]) && passed(R[c.id]) + R[c.id].n > 0).sort((a, b) => R[b.id].last - R[a.id].last), ok = mine.filter(c => full(R[c.id]));
    const subs = U().mySubjects(), s = params.get('s') || (subs.includes('math') ? 'math' : subs[0]), st = { q: '' }, dots = r => '<span class="ml-ch" role="img" aria-label="' + passed(r) + ' / 5">' + [0, 1, 2, 3, 4].map(i => '<i class="' + (r.l[i] ? 'on' : '') + '"></i>').join('') + '</span>';
    const row = (c, l) => { const r = rec(c); return '<a class="ml-row" href="#/mastery?c=' + c.id + (l || '') + '"><span><b>' + name(c) + '</b><small>' + sname(c.s) + (r.due ? ' · ' + T('مراجعة ', 'review ', '复习') + when(r.due) : '') + '</small></span>' + dots(r) + '</a>'; };
    const weak = all.filter(c => subs.includes(c.s) && !R[c.id]).map(c => ({ c, m: C().mastery(c) })).filter(x => x.m.n >= 2 && x.m.acc < 0.7).sort((a, b) => a.m.acc - b.m.acc).slice(0, 4).map(x => x.c), top = all.filter(c => c.s === s && !R[c.id]).sort((a, b) => b.p - a.p || b.a - a.a).slice(0, 4), sug = weak.length ? weak : top;
    v.innerHTML = crumbs(title()) + '<h1>' + ic('target') + ' ' + title() + '</h1><p class="muted">' + T('كل فكرة في خمسة مستويات: تفهمها، تطبّقها، تعكسها، تدمجها، ثم تحلّها بوقت الاختبار. تنتقل بثلاث إجابات صحيحة متتالية، ثم تعود الفكرة بعد ١ و٣ و٧ و١٤ و٣٠ يومًا.', 'Every idea in five levels: understand, apply, reverse, combine, then solve at exam pace. Three right answers in a row pass a level; the idea then returns after 1, 3, 7, 14 and 30 days.', '每个考点分五级：理解、应用、逆向、综合、限时。连续答对三题过级，之后第1、3、7、14、30天复习。') + '</p>' +
      '<div class="dg dg-3 ml-kpi">' + U().kpi('check', T('أفكار أتقنتها', 'Ideas mastered', '已精通'), N(ok.length) + ' <small>/ ' + N(all.length) + '</small>', T('المستويات الخمسة كلها', 'all five levels', '五级全部通过')) + U().kpi('bolt', T('قيد التدريب', 'In training', '训练中'), N(prog.length), '') + U().kpi('refresh', T('مستحقة اليوم', 'Due today', '今日复习'), N(due.length), due.length ? '' : T('لا شيء الآن', 'nothing now', '暂无'), due.length ? 'hot' : '') + '</div>' +
      (due.length ? '<section class="card"><h2 class="h3">' + ic('refresh') + ' ' + T('راجعها اليوم', 'Review today', '今天复习') + '</h2><div class="ml-l">' + due.map(c => row(c, '&l=r')).join('') + '</div></section>' : '') +
      (prog.length ? '<section class="card"><h2 class="h3">' + ic('bolt') + ' ' + T('أكمل ما بدأته', 'Continue', '继续') + '</h2><div class="ml-l">' + prog.slice(0, 6).map(c => row(c)).join('') + '</div></section>' : '') +
      (sug.length ? '<section class="card"><h2 class="h3">' + ic('spark') + ' ' + (weak.length ? T('ابدأ بأضعف أفكارك', 'Start with your weakest ideas', '从薄弱考点开始') : T('ابدأ بأكثر الأفكار تكرارًا في النماذج', 'Start with the ideas most frequent in the papers', '从试卷最常见考点开始')) + '</h2><div class="ml-l">' + sug.map(c => row(c)).join('') + '</div></section>' : '') +
      '<section class="card"><h2 class="h3">' + ic('network') + ' ' + T('كل الأفكار', 'All ideas', '全部考点') + '</h2><div class="cx-f"><div class="seg" role="group">' + ['math', 'physics', 'chemistry', 'chinese'].map(x => '<a class="' + (x === s ? 'on' : '') + '" href="#/mastery?s=' + x + '">' + sname(x) + '</a>').join('') + '</div><input type="search" id="mlF" placeholder="' + T('ابحث عن فكرة…', 'Find an idea…', '查找考点…') + '" aria-label="' + T('ابحث عن فكرة', 'Find an idea', '查找考点') + '"></div><div id="mlA"></div></section>';
    const box = v.querySelector('#mlA'), draw = () => { const f = st.q.trim().toLowerCase(), hit = c => !f || [c.n.ar, c.n.en, c.n.zh].join(' ').toLowerCase().includes(f), ls = M().CUR.subjects.find(x => x.id === s).units.flatMap(u => u.lessons).map(l => [l, C().ofLesson(l.id).filter(c => c.q && hit(c))]).filter(x => x[1].length); box.innerHTML = ls.map(([l, cs]) => '<details class="ml-les"' + (f ? ' open' : '') + '><summary><b>' + esc(L(l.title)) + '</b><small class="num">' + N(cs.filter(c => full(rec(c))).length) + ' / ' + N(cs.length) + '</small></summary><div class="ml-l">' + cs.map(c => row(c)).join('') + '</div></details>').join('') || '<p class="muted">' + T('لا توجد نتيجة.', 'Nothing found.', '没有结果。') + '</p>'; };
    v.querySelector('#mlF').oninput = e => { st.q = e.target.value; draw(); }; draw();
  }
  function view(v, params) { const id = params.get('c'), c = id && C().byId(id); if (id && (!c || !c.q)) { v.innerHTML = crumbs('<a href="#/mastery">' + title() + '</a>') + '<div class="card"><p>' + T('لا توجد أسئلة لهذه الفكرة بعد.', 'This idea has no questions yet.', '该考点暂无题目。') + '</p></div>'; return; } if (!c) return lab(v, params); const l = params.get('l'); if (l === 'r') return rec(c).due ? train(v, c, 1, true) : one(v, c); if (l === '5') return race(v, c); if (+l >= 1 && +l <= 4) return train(v, c, +l - 1); one(v, c); }
  window.MEEP_MASTERY = { rec, passed, full, nextQ, recognise, due: () => { const R = (M().data() || {}).lab || {}; return Object.keys(R).filter(k => R[k].due && R[k].due <= now() + 3600000); } };
  window.MEEP_VIEWS = Object.assign(window.MEEP_VIEWS || {}, { mastery: (v, p) => { const h = location.hash; if (C().data()) return U().withIndex(v, () => view(v, p)); U().loading(v); C().load().then(() => { if (location.hash === h) U().withIndex(v, () => view(v, p)); }, () => { v.innerHTML = '<div class="card ld-err"><p>' + T('تعذّر التحميل. تحقّق من الاتصال ثم أعد المحاولة.', 'Could not load. Check your connection and try again.', '加载失败，请检查网络。') + '</p></div>'; }); } });
})();
