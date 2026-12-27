/* Bakeel Question Studio — the page, the buttons on every question, and keeping generated questions in the student's record.
   Everything here is generated on the device from verified templates; nothing is presented as an official question. */
(function () {
  'use strict';
  const S = window.MEEP_STUDIO, C = () => window.MEEP_CONCEPTS, M = () => window.MEEP, FD = window.MEEP_FOUNDER, X = S.X;
  const lg = () => M().prefs().lang || 'ar', T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e, ic = n => window.ICO ? ICO(n) : '';
  const N = x => M().N(x), L = o => M().L(o), esc = s => M().esc(s), R = (s, q) => M().R(s, M().ctxOf(q));
  const reg = q => { if (q) M().QBY[q.id] = q; return q; };
  /* questions of the student's notebook, saved list and exams are built again from their ids */
  function adopt(ids) { (ids || []).forEach(id => { if (/^S-/.test(id) && !M().QBY[id]) reg(S.byId(id)); }); }
  function adoptAll() { const d = M().data(); if (!d) return; adopt(Object.keys(d.nb || {})); adopt(Object.keys(d.sv || {})); (d.mocks || []).forEach(m => adopt(m.ids)); const mk = M().safeGet(M().rk('mock')); if (mk) adopt(mk.ids); const p = M().safeGet(M().rk('prac')); if (p) adopt(p.ids); }
  S.adopt = adopt; S.adoptAll = adoptAll; try { const st = M().safeGet('meep:studio'); if (st && st.share != null) S.cfg.share = st.share; if (st && Array.isArray(st.people) && st.people.length) S.cfg.people = st.people; } catch (e) { } adoptAll();

  /* the template closest to a bank question: same law, then same words */
  const norm = s => String(s || '').replace(/\\(left|right|,|;|!)/g, '').replace(/[\s{}$]/g, '').toLowerCase();
  function nearest(q, cid) {
    const ts = S.TPL[cid] || [], txt = norm([q.e && (q.e.en || q.e.ar), q.q.en, q.q.ar].join(' ')); let best = 0, bs = -1;
    ts.forEach((t, i) => { let s = 0; if (t.R) { if (txt.includes(norm(t.R.tex))) s += 6; const rhs = norm(t.R.tex.split('=').slice(-1)[0]); if (rhs.length > 2 && txt.includes(rhs)) s += 3; } if (t.name && t.name.en) t.name.en.toLowerCase().split(/\W+/).forEach(w => { if (w.length > 4 && txt.includes(w)) s++; }); if (s > bs) { bs = s; best = i; } });
    return best;
  }
  function baseOf(q) { if (q.gen) return q; const c = C().of(q); if (!c || !S.TPL[c.id]) return null; const t = nearest(q, c.id); for (let i = 0; i < 40; i++) { const x = S.build(c.id, t, { seed: S.hash(q.id) + i * 7919, ask: 0, word: 0, unit: 0, story: 0, merge: 0, lv: 0 }); if (x) return x; } return S.make(c.id); }

  const OPS = [
    ['sim', 'cards', () => T('سؤال مشابه', 'Similar question', '相似题')], ['num', 'refresh', () => T('غيّر الأرقام', 'Change the numbers', '换数字')], ['ask', 'target', () => T('غيّر المطلوب', 'Change what is asked', '换所求')], ['rev', 'replay', () => T('اعكس المعطيات', 'Reverse the givens', '逆向提问')], ['word', 'pencil', () => T('غيّر الصياغة', 'Change the wording', '换说法')], ['unit', 'convert', () => T('غيّر الوحدات', 'Change the units', '换单位')],
    ['easier', 'chevdown', () => T('أسهل', 'Easier', '更简单')], ['harder', 'trend', () => T('أصعب', 'Harder', '更难')], ['merge2', 'layers', () => T('ادمج فكرتين', 'Merge two ideas', '融合两个考点')], ['merge3', 'network', () => T('ادمج ثلاث أفكار', 'Merge three ideas', '融合三个考点')], ['story', 'book', () => T('حوّله إلى قصة تطبيقية', 'Turn into a story', '改成应用题')], ['zh', 'hanzi', () => T('حوّله إلى الصينية', 'Turn into Chinese', '转成中文')],
    ['ten', 'list', () => T(N(10) + ' أسئلة أخرى', '10 more questions', '再来10题')], ['test', 'timer', () => T('اختبار كامل من الفكرة', 'Full test on this idea', '考点完整测试')]
  ];
  const NOTE = { ask: ['هذا السؤال لا يقبل مطلوبًا آخر.', 'This question has no other quantity to ask for.', '本题没有其他可问的量。'], rev: ['لا يمكن عكس هذا السؤال.', 'This question cannot be reversed.', '本题无法逆向。'], word: ['لهذا السؤال صياغة واحدة.', 'This question has one wording.', '本题只有一种说法。'], unit: ['لا وحدات أخرى لهذا السؤال.', 'No other units fit this question.', '本题没有可换的单位。'], merge2: ['لا توجد فكرة أخرى متوافقة للدمج.', 'No matching idea to merge with.', '没有可融合的考点。'], merge3: ['لا توجد ثلاث أفكار متوافقة للدمج.', 'No three matching ideas.', '没有三个可融合的考点。'], story: ['لا قصة مناسبة لهذا السؤال.', 'No fitting story for this question.', '没有合适的情境。'] };
  const opsHTML = can => '<div class="st-ops">' + OPS.filter(o => o[0] !== 'zh' || lg() !== 'zh').map(o => { const off = can && can[o[0]] === false || (o[0] === 'zh' && can && !can.zh); return '<button type="button" class="st-op" data-op="' + o[0] + '"' + (off ? ' disabled title="' + esc(T.apply(null, NOTE[o[0]] || ['', '', ''])) + '"' : '') + '>' + ic(o[1]) + '<span>' + o[2]() + '</span></button>'; }).join('') + '</div>';
  const label = q => '<p class="st-lab"><span class="pill trial">' + ic('spark') + ' ' + T('سؤال مولّد وليس من اختبار رسمي', 'Generated, not from an official exam', '生成题，非官方试题') + '</span><span class="pill ok">' + ic('check') + ' ' + T('تحقّق النظام من إجابته', 'Answer checked by the system', '答案已由系统验证') + '</span><span class="pill">' + ic('timer') + ' ' + N(q.gen.secs) + T(' ثانية', ' s', ' 秒') + '</span>' + (q.gen.story ? '<span class="pill">' + T(FD.storyNote.ar, FD.storyNote.en, FD.storyNote.zh) + '</span>' : '') + '</p>';

  /* after answering a generated question: law, quick way, why each other option is wrong, concept */
  function extra(q) {
    const g = q.gen, L8 = 'ABCDEFGH', cs = (g.cs || [g.c]).map(id => C() && C().byId(id)).filter(Boolean);
    return '<div class="st-x">' + (g.law && g.law.length ? '<div class="formula">' + g.law.map(f => '<div class="f">' + R('$' + f + '$', q) + '</div>').join('') + '</div>' : '') +
      '<p><b>' + ic('bolt') + ' ' + T('الحل السريع: ', 'Quick way: ', '速解：') + '</b>' + R(L(g.quick), q) + '</p>' +
      '<details class="st-why"><summary>' + T('لماذا الخيارات الأخرى خاطئة؟', 'Why are the other options wrong?', '其他选项错在哪里？') + '</summary><ul>' + q.o.map((o, i) => i === q.a ? '' : '<li><b>' + L8[i] + '</b> ' + M().optText(o, q) + ' — ' + R(L(g.why[i]), q) + '</li>').join('') + '</ul></details>' +
      (cs.length ? '<p class="st-c">' + ic('network') + ' ' + T('الفكرة: ', 'Concept: ', '考点：') + cs.map(c => '<a href="#/concept/' + c.id + '">' + esc(L(c.n)) + '</a>').join(' + ') + '</p>' : '') + '</div>';
  }
  window.MEEP_STUDIO_EXTRA = extra;

  /* buttons + the question they produce; q may be a bank question or a generated one */
  function panel(box, q, o) {
    o = o || {}; let cur = baseOf(q), shown = o.show ? cur : null, zh = false, msgT;
    if (!cur) { box.innerHTML = '<p class="muted">' + T('لا قالب لهذه الفكرة بعد.', 'No template for this concept yet.', '该考点暂无模板。') + '</p>'; return; }
    box.classList.add('st-panel');
    box.innerHTML = (o.page ? '' : '<p class="st-h"><b>' + ic('shuffle') + ' ' + esc(FD.sec('studio', lg())) + '</b> <small class="muted">' + (q.gen ? '' : T('الأسئلة الجديدة مبنية على فكرة هذا السؤال، ولا تغيّر نص السؤال الأصلي.', 'New questions are built on the idea of this one; the original text is not changed.', '新题基于本题考点，原题不变。')) + '</small></p>') + '<div class="st-ob"></div><p class="st-msg" role="status"></p><div class="st-out"></div>';
    const ob = box.querySelector('.st-ob'), out = box.querySelector('.st-out'), msg = box.querySelector('.st-msg');
    const say = s => { msg.textContent = s; clearTimeout(msgT); msgT = setTimeout(() => { msg.textContent = ''; }, 6000); };
    function draw() {
      ob.innerHTML = opsHTML(S.can(cur)); ob.querySelectorAll('[data-op]').forEach(b => b.onclick = () => act(b.dataset.op)); const z = ob.querySelector('[data-op="zh"]'); if (z && zh) z.querySelector('span').textContent = T('أعده إلى العربية', 'Back to English', '恢复');
      out.innerHTML = ''; if (!shown) return; reg(shown); const w = document.createElement('div'); w.className = 'card st-q'; w.innerHTML = label(shown); w.appendChild(M().questionCard(zh ? MEEP_IN_ZH(shown) : shown, { num: 1 })); out.appendChild(w);
    }
    function act(op) {
      const cid = cur.gen.c;
      if (op === 'zh') { zh = !zh; if (!shown) { if (!q.gen) { out.innerHTML = ''; const w = document.createElement('div'); w.className = 'card st-q'; if (zh) { w.innerHTML = '<p class="muted">' + T('السؤال نفسه بالصينية:', 'The same question in Chinese:', '中文题目：') + '</p>'; w.appendChild(M().questionCard(MEEP_IN_ZH(q), { num: 1 })); out.appendChild(w); } const s = ob.querySelector('[data-op="zh"] span'); s.textContent = zh ? T('أعده إلى العربية', 'Back to English', '恢复') : OPS.find(x => x[0] === 'zh')[2](); return; } shown = cur; } return draw(); }
      if (op === 'ten' || op === 'test') { const n = op === 'ten' ? 10 : 15, qs = S.many(cid, n); if (qs.length < 5) return say(T('لم يتوفر عدد كافٍ من الأسئلة المختلفة لهذه الفكرة.', 'Not enough different questions for this idea.', '该考点的不同题目不够。')); qs.forEach(reg); if (op === 'ten') { M().setSession(qs.map(x => x.id)); location.hash = '#/practice?ids=1&n=' + qs.length + '&t=' + Date.now().toString(36) + '&back=' + encodeURIComponent('#/question-studio?c=' + cid); } else { const c = C().byId(cid), t = l => (l === 'ar' ? 'اختبار الفكرة: ' : l === 'zh' ? '考点测试：' : 'Concept test: ') + c.n[l]; MEEP_CBT.list(cur.s, qs.map(x => x.id), Math.max(5, Math.ceil(qs.reduce((a, x) => a + x.gen.secs, 0) / 60)), { ar: t('ar'), en: t('en'), zh: t('zh') }, 'concept'); } return; }
      const nx = !shown && (op === 'sim' || op === 'num') ? cur : S.change(cur, op);
      if (!nx) return say(T('تعذّر توليد سؤال صحيح بهذا التغيير. جرّب زرًا آخر.', 'No correct question could be built with this change. Try another button.', '无法按此变化生成正确题目，请试其他按钮。'));
      cur = shown = nx; if (o.on) o.on(nx); draw(); const f = out.querySelector('.qcard'); if (f && o.page !== 1) f.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    draw();
  }
  window.MEEP_QXP = Object.assign(window.MEEP_QXP || {}, { studio: (box, q) => panel(box, q) });

  /* ================================================================ page */
  function vStudio(v, params) {
    let c = C().byId(params.get('c')) || null, s = c ? c.s : (M().SUBJ[params.get('s')] ? params.get('s') : MEEP_UI.mySubjects()[0]);
    const all = C().all().filter(x => S.TPL[x.id]); if (!c) c = all.filter(x => x.s === s).sort((a, b) => b.p - a.p || b.a - a.a)[0];
    draw();
    function draw() {
      s = c.s; const own = all.filter(x => x.s === s), les = M().SUBJ[s].units.reduce((a, u) => a.concat(u.lessons), []);
      v.innerHTML = '<div class="crumbs"><a href="#/home">' + M().t('home') + '</a> / ' + esc(FD.sec('studio', lg())) + '</div>' +
        '<div class="hero cx-hero"><span class="sec-tag">' + FD.svg(20) + ' ' + esc(FD.sec('studio', lg())) + '</span><h1>' + T('سؤال واحد، وعشرات الصيغ', 'One idea, dozens of questions', '一个考点，千变万化') + '</h1><p>' + esc(L(FD.motto)) + '</p><p>' + T('يبني الاستوديو أسئلة جديدة من ' + N(S.templates()) + ' قالبًا في ' + N(all.length) + ' فكرة، ويراجع إجابة كل سؤال قبل عرضه.', 'The studio builds new questions from ' + S.templates() + ' templates over ' + all.length + ' concepts and checks every answer before showing it.', '题目工坊用' + S.templates() + '个模板覆盖' + all.length + '个考点，每题先验证再显示。') + '</p></div>' +
        '<div class="chips cx-sub">' + CSCA.SUBJ.map(k => '<button type="button" class="chip' + (k === s ? ' on' : '') + '" data-s="' + k + '">' + esc(L(M().SUBJ[k].name)) + '</button>').join('') + '</div>' +
        '<label class="st-pick">' + T('اختر الفكرة', 'Choose the concept', '选择考点') + '<select id="stC">' + les.map(l => { const o = own.filter(x => x.l === l.id); return o.length ? '<optgroup label="' + esc(L(l.title)) + '">' + o.map(x => '<option value="' + x.id + '"' + (x.id === c.id ? ' selected' : '') + '>' + esc(L(x.n)) + '</option>').join('') + '</optgroup>' : ''; }).join('') + '</select></label>' +
        '<p class="row" style="gap:8px;align-items:center">' + C().stChip(C().mastery(c).st) + C().clsChip(c) + '<a href="#/concept/' + c.id + '">' + T('صفحة الفكرة وشرحها', 'Concept page', '考点页面') + '</a></p><div id="stP"></div>' +
        '<p class="muted" style="font-size:13.5px">' + ic('info') + ' ' + T('كل سؤال هنا أصلي ومولّد للتدريب، وعليه علامة تميّزه عن أسئلة الاختبارات السابقة. يُرفض أي سؤال لا يجتاز التحقق.', 'Every question here is original and generated for practice, and is marked apart from past-exam questions. A question that fails the check is never shown.', '此处题目均为原创生成的练习题，与历年真题分开标注；未通过验证的题目不会显示。') + '</p><p class="sec-credit">' + FD.svg(22) + FD.say('initiative', lg()) + '</p>';
      v.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { c = all.filter(x => x.s === b.dataset.s).sort((x, y) => y.p - x.p || y.a - x.a)[0]; url(); draw(); });
      v.querySelector('#stC').onchange = e => { c = C().byId(e.target.value); url(); draw(); };
      const q = S.make(c.id, { ask: 0, word: 0, unit: 0, story: 0, merge: 0, lv: 0 }); panel(v.querySelector('#stP'), q, { show: 1, page: 1 });
    }
    function url() { history.replaceState(null, '', '#/question-studio?c=' + c.id); }
  }
  window.MEEP_VIEWS = Object.assign(window.MEEP_VIEWS || {}, { 'question-studio': (v, p) => { MEEP_UI.loading(v); C().load().then(() => { if (v.isConnected) vStudio(v, p); }).catch(e => { console.error(e); v.innerHTML = '<div class="card"><p>' + T('تعذّر تحميل البيانات. حدّث الصفحة.', 'Could not load the data. Reload the page.', '数据加载失败，请刷新。') + '</p></div>'; }); } });
})();
