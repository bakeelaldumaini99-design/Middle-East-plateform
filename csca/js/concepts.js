/* CSCA Academy — the concept network, the most repeated concepts and the page of every concept.
   Data: data/concepts.<hash>.json, computed from the bank by tools/csca/concepts.js at build time.
   A concept counts as mastered only from different questions, different wordings and different days. */
(function () {
  'use strict';
  const M = () => window.MEEP, E = () => window.MEEP_ENGINE, FD = window.MEEP_FOUNDER;
  const lg = () => M().prefs().lang || 'ar', T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e;
  const N = x => M().N(x), L = o => M().L(o), esc = s => M().esc(s), ic = n => window.ICO ? ICO(n) : '', DAY = 86400000;
  let C = null, P = null, BY = null, NUM = null, QC = null, FAM = null, DUP = null, QCLS = null;
  function load() {
    if (C) return Promise.resolve(C);
    if (!P) P = Promise.all([fetch(CSCA.M.concepts).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }), M().loadIndex()]).then(([d]) => {
      const I = M().idx(); if (!I) throw new Error('index');
      BY = {}; NUM = {}; QC = {}; FAM = {}; DUP = {}; const K = { u: 'unique', m: 'multi', r: 'reverse', c: 'concept', n: 'numeric', x: 'exact' }; QCLS = {};
      d.c.forEach(c => { BY[c.id] = c; (NUM[c.l] = NUM[c.l] || []).push(c); c.qs = []; c.s = M().CUR.lessonById[c.l].s; c.next = []; });
      d.c.forEach(c => c.pre.forEach(p => BY[p] && BY[p].next.push(c.id)));
      Object.keys(d.map).forEach(l => { const row = I[l] || []; for (let i = 0; i < row.length; i++) { const c = NUM[l][parseInt(d.map[l][i], 36)]; if (c) { QC[row[i][0]] = c; c.qs.push(row[i]); } } });
      Object.keys(d.cls || {}).forEach(l => { const row = I[l] || []; for (let i = 0; i < row.length; i++) QCLS[row[i][0]] = K[d.cls[l][i]]; }); d.fam.forEach((g, i) => g.forEach(id => { FAM[id] = i + 1; })); d.dup.forEach((g, i) => g.forEach(id => { DUP[id] = i + 1; }));
      C = d; return d;
    }).catch(e => { P = null; throw e; });
    return P;
  }
  const of = q => QC && QC[typeof q === 'string' ? q : q.id] || null;
  /* other questions of the same idea: same family first, then the rest of the concept; unseen first */
  function similar(q, n) {
    const c = of(q); if (!c) return [];
    const ans = M().data().ans || {}, f = FAM[q.id];
    return c.qs.map(x => x[0]).filter(id => id !== q.id && M().QBY[id] && !(DUP[id] && DUP[id] === DUP[q.id]))
      .map(id => ({ id, r: (ans[id] ? 0 : 4) + (f && FAM[id] === f ? 2 : 0) + (M().QBY[id].d === q.d ? 1 : 0) + Math.random() }))
      .sort((a, b) => b.r - a.r).slice(0, n || 5).map(x => x.id);
  }
  /* n questions of a concept with as many different wordings as possible */
  function pick(c, n, o) {
    o = o || {}; const ans = M().data().ans || {}, seen = {}, out = [];
    const all = c.qs.filter(x => M().QBY[x[0]] && (!o.d || x[1] === o.d) && (!o.exam || x[2])).map(x => ({ id: x[0], r: (ans[x[0]] ? 0 : 2) + (x[2] ? 1 : 0) + Math.random() * 1.5 })).sort((a, b) => b.r - a.r).map(x => x.id);
    for (const pass of [0, 1]) for (const id of all) { if (out.length >= n) break; if (out.includes(id)) continue; const k = FAM[id] || id; if (!pass && seen[k]) continue; if (DUP[id] && seen['d' + DUP[id]]) continue; seen[k] = 1; if (DUP[id]) seen['d' + DUP[id]] = 1; out.push(id); }
    return out;
  }
  let SA = null, SAn = -1; // answers to generated questions, by concept; kept until the record grows
  function genAns(id, ans) { const ks = Object.keys(ans); if (ks.length !== SAn) { SA = {}; SAn = ks.length; ks.forEach(k => { if (QC && QC[k]) return; const f = /^F-([a-z]-[a-z]+\.[a-z0-9-]+?)-([0-9a-z])-([a-z]+\d+)-[0-9a-z]+$/.exec(k); if (f) { (SA[f[1]] = SA[f[1]] || []).push([k, 'g' + f[2] + f[3]]); return; } const m = /^S-([a-z]-[a-z]+\.[a-z0-9-]+?)-([0-9a-z]+)-[0-9a-z]+-([0-9a-z]{6})$/.exec(k); if (m) (SA[m[1]] = SA[m[1]] || []).push([k, 'g' + m[2] + m[3].slice(1, 3)]); }); } return SA[id] || []; }
  function mastery(c) {
    const ans = M().data().ans || {}; let n = 0, ok = 0, last = 0; const words = {}, days = {};
    genAns(c.id, ans).forEach(([k, w]) => { const r = ans[k]; n++; if (r[0]) { ok++; words[w] = 1; if (r[1]) { days[Math.floor(r[1] / DAY)] = 1; last = Math.max(last, r[1]); } } });
    c.qs.forEach(x => { const r = ans[x[0]]; if (!r) return; n++; if (r[0]) { ok++; words[FAM[x[0]] || x[0]] = 1; if (r[1]) { days[Math.floor(r[1] / DAY)] = 1; last = Math.max(last, r[1]); } } });
    const w = Object.keys(words).length, d = Object.keys(days).length;
    const allW = new Set(c.qs.map(x => FAM[x[0]] || x[0])).size;
    const need = { q: Math.min(5, c.qs.length), w: Math.min(3, allW), d: c.qs.length > 1 ? 2 : 1, acc: 0.8 };
    const acc = n ? ok / n : 0;
    let st = 'none';
    if (n) st = 'learn';
    if (ok >= 2 && acc >= 0.6) st = 'prog';
    if (c.qs.length && ok >= need.q && w >= need.w && d >= need.d && acc >= need.acc) st = Date.now() - last > 30 * DAY ? 'refresh' : 'mast';
    const pr = !c.qs.length ? 0 : Math.min(1, (Math.min(1, ok / need.q) + Math.min(1, w / need.w) + Math.min(1, d / need.d) + (n >= 2 ? Math.min(1, acc / need.acc) : 0)) / 4);
    return { st, n, ok, w, d, acc, need, last, p: pr };
  }
  const ST = { none: ['لم تبدأ', 'Not started', '未开始'], learn: ['قيد التعلّم', 'Learning', '学习中'], prog: ['يتقدّم', 'Progressing', '进步中'], mast: ['متقَنة', 'Mastered', '已掌握'], refresh: ['تحتاج إنعاشًا', 'Needs a refresh', '需要复习'] };
  const stChip = st => '<span class="cst cst-' + st + '">' + (st === 'mast' ? ic('check') : '') + T.apply(null, ST[st]) + '</span>';
  const CLS = { vh: ['تكرار مرتفع جدًا', 'Very high frequency', '极高频'], h: ['تكرار مرتفع', 'High frequency', '高频'], m: ['تكرار متوسط', 'Medium frequency', '中频'], l: ['تكرار منخفض', 'Low frequency', '低频'], none: ['لم تظهر في النماذج الموثّقة', 'Not in the documented papers', '现有试卷中未出现'], na: ['نموذج موثّق واحد فقط', 'Only one documented paper', '仅有一份试卷'] };
  const clsChip = c => '<span class="cfr cfr-' + c.cls + '">' + (c.cls === 'vh' ? ic('flameq') : '') + T.apply(null, CLS[c.cls]) + '</span>';
  const DF = d => d < 1.4 ? T('سهل', 'Easy', '简单') : d < 2.1 ? T('متوسط', 'Medium', '中等') : T('صعب', 'Hard', '较难');
  const subj = s => L(M().SUBJ[s].name), exName = k => L((M().EXAMS[k] || {}).name) || k;
  const law = (f, c) => '<div class="f">' + M().R('$' + f + '$', M().ctxOf({ s: c.s, l: c.l })) + '</div>';
  const laws = c => c.s === 'chinese' ? '<div class="formula"><div class="f zh" lang="zh" dir="ltr">' + c.f.map(f => esc(f.replace(/\\ /g, ' '))).join('　') + '</div></div>' : '<div class="formula">' + c.f.map(f => law(f, c)).join('') + '</div>';
  const dirA = () => T('←', '→', '→');
  const crumbs = x => '<div class="crumbs"><a href="#/home">' + M().t('home') + '</a> / ' + x + '</div>';
  const kdate = k => { const d = String((M().EXAMS[k] || {}).date || ''); return d.slice(0, 7); };
  function practice(ids, back) { if (!ids.length) return; M().setSession(ids); location.hash = '#/practice?ids=1&n=' + ids.length + '&t=' + Date.now().toString(36) + (back ? '&back=' + encodeURIComponent(back) : ''); }

  /* appearances per documented paper: one bar per paper, value on top */
  function chart(c, small) {
    const P0 = C.papers[c.s] || [], mx = Math.max(1, ...c.h), W = small ? 14 : 64, H = small ? 26 : 120, w = P0.length * W;
    const bars = P0.map((k, i) => { const v = c.h[i], bh = v ? Math.max(small ? 5 : 8, Math.round(v / mx * (H - (small ? 2 : 22)))) : 2, x = i * W + (small ? 2 : 17), bw = small ? 10 : 30, y = H - bh; return '<g><title>' + esc(exName(k)) + ': ' + N(v) + '</title><rect x="' + i * W + '" y="0" width="' + W + '" height="' + H + '" fill="transparent"/><path class="cb' + (v ? '' : ' z') + '" d="M' + x + ' ' + H + 'V' + (y + 3) + 'q0-3 3-3h' + (bw - 6) + 'q3 0 3 3V' + H + 'z"/>' + (small ? '' : '<text x="' + (x + bw / 2) + '" y="' + (y - 6) + '" text-anchor="middle" class="cv">' + N(v) + '</text><text x="' + (x + bw / 2) + '" y="' + (H + 18) + '" text-anchor="middle" class="cx">' + kdate(k) + '</text>') + '</g>'; }).join('');
    return '<svg class="cchart' + (small ? ' sm' : '') + '" dir="ltr" viewBox="0 0 ' + w + ' ' + (H + (small ? 0 : 24)) + '" width="' + w + '" role="img" aria-label="' + esc(T('مرات الظهور في كل نموذج موثّق: ', 'Appearances in each documented paper: ', '各份试卷中的出现次数：') + P0.map((k, i) => kdate(k) + ' ' + c.h[i]).join('، ')) + '">' + bars + '</svg>';
  }
  const lastSeen = c => { const P0 = C.papers[c.s] || []; for (let i = P0.length - 1; i >= 0; i--) if (c.h[i]) return P0[i]; return null; };

  /* ================================================================ most repeated concepts */
  function vFreq(v, params) {
    const st = { s: params.get('s') || (window.MEEP_UI ? MEEP_UI.mySubjects()[0] : 'math'), u: '', y: '', d: '', c: '', m: '' };
    if (!M().SUBJ[st.s]) st.s = 'math';
    draw();
    function rows() {
      const P0 = C.papers[st.s] || [], yi = st.y ? P0.map((k, i) => kdate(k).slice(0, 4) === st.y ? i : -1).filter(i => i >= 0) : P0.map((k, i) => i);
      return C.c.filter(c => c.s === st.s && c.a).map(c => ({ c, a: yi.reduce((x, i) => x + c.h[i], 0), p: yi.filter(i => c.h[i]).length, of: yi.length, m: mastery(c) }))
        .filter(x => x.a && (!st.u || M().CUR.lessonById[x.c.l].u === st.u) && (!st.d || (st.d === '1' ? x.c.d < 1.4 : st.d === '2' ? x.c.d >= 1.4 && x.c.d < 2.1 : x.c.d >= 2.1)) && (!st.c || x.c.cls === st.c) && (!st.m || x.m.st === st.m))
        .sort((a, b) => b.p - a.p || b.a - a.a);
    }
    function draw() {
      const P0 = C.papers[st.s] || [], R0 = rows(), S = M().SUBJ[st.s], years = [...new Set(P0.map(k => kdate(k).slice(0, 4)))], few = P0.length < 3;
      const nq = P0.reduce((a, k) => a + ((M().DATA.n.paper || {})[k + '|' + st.s] || 0), 0);
      v.innerHTML = crumbs(T('الأفكار الأكثر تكرارًا', 'Most repeated concepts', '高频考点')) +
        '<div class="hero cx-hero"><span class="sec-tag">' + ic('network') + FD.sec('series', lg()) + '</span><h1>' + T('الأفكار الأكثر تكرارًا', 'Most repeated concepts', '高频考点') + (lg() === 'zh' ? '' : ' <span class="zh" lang="zh">高频考点</span>') + '</h1><p>' + T('محسوبة من نماذج الاختبارات السابقة الموثّقة في بنك الأكاديمية وحدها.', 'Counted only from the documented past papers in the academy’s bank.', '仅根据学院题库中有据可查的历年试卷统计。') + '</p></div>' +
        '<div class="chips cx-sub">' + CSCA.SUBJ.map(s => '<button type="button" class="chip' + (s === st.s ? ' on' : '') + '" data-s="' + s + '">' + esc(subj(s)) + '</button>').join('') + '</div>' +
        '<div class="card cx-src"><p><b>' + T('النماذج المستخدمة: ', 'Papers used: ', '所用试卷：') + N(P0.length) + '</b> · ' + N(nq) + T(' سؤالًا', ' questions', ' 题') + ' — ' + P0.map(k => esc(exName(k)) + ' <small class="muted">(' + ((M().EXAMS[k] || {}).kind === 'official' ? T('رسمي', 'official', '官方') : T('مسترجع', 'recalled', '回忆版')) + ')</small>').join('، ') + '</p>' +
        '<p class="muted">' + T('لا تدخل في الحساب: الأسئلة المولّدة، والترجمات، والنسخ المكررة داخل النموذج الواحد، وكتب التدريب. النماذج «المسترجعة» كتبها طلاب بعد الاختبار وليست منشورة رسميًا. التكرار السابق يساعدك على ترتيب مذاكرتك ولا يضمن ما سيأتي في اختبارك.', 'Not counted: generated questions, translations, repeated copies inside one paper and workbooks. “Recalled” papers were written down by students after the exam and are not officially published. Past frequency helps you order your study; it does not guarantee what your exam will contain.', '不计入：生成题、译文、同卷重复题和练习册。“回忆版”由考生考后整理，并非官方公布。历史频率有助于安排复习，但不保证你的考试内容。') + '</p>' + (few ? '<p class="cx-warn">' + ic('info') + ' ' + T('لهذه المادة نموذج موثّق واحد، وهو لا يكفي لتصنيف التكرار؛ نعرض ما ظهر فيه فقط.', 'This subject has one documented paper, which is not enough to rate frequency; we only show what appeared in it.', '该科仅有一份试卷，不足以判定频率，仅列出其中出现的考点。') + '</p>' : '') + '</div>' +
        '<div class="filters cx-f">' +
          sel('u', T('كل الفصول', 'All chapters', '全部章节'), S.units.map(u => [u.id, L(u.title || u.name)])) +
          sel('y', T('كل السنوات', 'All years', '全部年份'), years.map(y => [y, N(+y).replace(/[,٬]/g, '')])) +
          sel('d', T('كل المستويات', 'All difficulties', '全部难度'), [['1', DF(1)], ['2', DF(2)], ['3', DF(3)]]) +
          (few ? '' : sel('c', T('كل درجات التكرار', 'All frequencies', '全部频率'), ['vh', 'h', 'm', 'l'].map(k => [k, T.apply(null, CLS[k])]))) +
          sel('m', T('كل درجات الإتقان', 'Any mastery', '全部掌握度'), ['none', 'learn', 'prog', 'mast', 'refresh'].map(k => [k, T.apply(null, ST[k])])) + '</div>' +
        '<p class="muted" role="status">' + N(R0.length) + T(' فكرة', ' concepts', ' 个考点') + '</p><div class="cx-list">' + R0.map((x, i) => row(x, i)).join('') + '</div>' + (R0.length ? '' : '<div class="card"><p class="muted">' + T('لا توجد أفكار بهذه الشروط. غيّر المرشّحات.', 'No concepts match. Change the filters.', '没有符合条件的考点，请调整筛选。') + '</p></div>') +
        '<p class="sec-credit">' + FD.svg(22) + FD.say('initiative', lg()) + '</p>';
      v.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { st.s = b.dataset.s; st.u = st.y = st.c = ''; history.replaceState(null, '', '#/freq?s=' + st.s); draw(); });
      v.querySelectorAll('.cx-f select').forEach(x => x.onchange = () => { const k = x.dataset.k; st[k] = x.value; draw(); const y = v.querySelector('.cx-f [data-k="' + k + '"]'); y && y.focus(); });
    }
    function sel(k, all, opts) { return '<select data-k="' + k + '" aria-label="' + esc(all) + '"><option value="">' + esc(all) + '</option>' + opts.map(o => '<option value="' + o[0] + '"' + (st[k] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>'; }
    function row(x, i) {
      const c = x.c, pct = Math.round(x.p / x.of * 100), ls = lastSeen(c);
      return '<details class="card cx-row"><summary><span class="cx-n num">' + N(i + 1) + '</span><span class="cx-t"><b>' + esc(L(c.n)) + '</b><small>' + esc(L(M().CUR.lessonById[c.l].title)) + '</small></span>' + chart(c, 1) + '<span class="cx-p"><b class="num">' + N(pct) + '%</b><small>' + T('ظهرت في ', 'in ', '出现于 ') + N(x.p) + ' / ' + N(x.of) + T(' نماذج', ' papers', ' 份') + '</small></span>' + clsChip(c) + stChip(x.m.st) + '</summary>' +
        '<div class="cx-b"><dl class="cx-dl"><div><dt>' + T('مرات الظهور', 'Appearances', '出现次数') + '</dt><dd class="num">' + N(x.a) + '</dd></div><div><dt>' + T('آخر ظهور موثّق', 'Last documented', '最近出现') + '</dt><dd>' + (ls ? esc(exName(ls)) : '—') + '</dd></div><div><dt>' + T('الصعوبة', 'Difficulty', '难度') + '</dt><dd>' + DF(c.d) + '</dd></div><div><dt>' + T('أسئلة متاحة للتدريب', 'Questions to practise', '可练习题数') + '</dt><dd class="num">' + N(c.q) + '</dd></div></dl>' + laws(c) +
        '<p>' + ic('target') + ' <b>' + T('كيف تتعرّف عليها: ', 'How to recognise it: ', '如何识别：') + '</b>' + esc(L(c.r)) + '</p><p>' + ic('flag') + ' <b>' + T('الخطأ الشائع: ', 'Common mistake: ', '常见错误：') + '</b>' + esc(L(c.m)) + '</p><div class="row"><a class="btn sm" href="#/concept/' + c.id + '">' + T('افتح صفحة الفكرة', 'Open the concept', '打开考点') + '</a></div></div></details>';
    }
  }

  /* ================================================================ map of all concepts */
  function vMap(v, params) {
    let s = params.get('s'); if (!M().SUBJ[s]) s = window.MEEP_UI ? MEEP_UI.mySubjects()[0] : 'math';
    const S = M().SUBJ[s], cs = C.c.filter(c => c.s === s), ms = cs.map(c => [c, mastery(c)]), by = {}; ms.forEach(x => { by[x[0].id] = x[1]; });
    const cnt = k => ms.filter(x => x[1].st === k).length, usable = cs.filter(c => c.q).length;
    // next best concept: not mastered, prerequisites ready, repeated most often
    const nx = ms.filter(([c, m]) => c.q && m.st !== 'mast').map(([c, m]) => ({ c, m, r: c.p * 3 + c.a - (c.pre.filter(p => by[p] && !['mast', 'prog'].includes(by[p].st)).length * 4) + (m.st === 'learn' ? 3 : m.st === 'refresh' ? 5 : 0) })).sort((a, b) => b.r - a.r).slice(0, 3);
    v.innerHTML = crumbs(T('خريطة الأفكار', 'Concept map', '考点地图')) + '<h1>' + ic('network') + ' ' + T('خريطة إتقان الأفكار', 'Concept mastery map', '考点掌握地图') + '</h1><p class="muted">' + esc(L(FD.motto)) + ' ' + T('كل مربع فكرة واحدة تأتي في الاختبار بأرقام وصياغات مختلفة.', 'Each tile is one idea that the exam asks with different numbers and wording.', '每个方块是一个考点，考试会换数字、换说法来考。') + '</p>' +
      '<div class="chips cx-sub">' + CSCA.SUBJ.map(x => '<a class="chip' + (x === s ? ' on' : '') + '" href="#/concepts?s=' + x + '" style="text-decoration:none">' + esc(subj(x)) + '</a>').join('') + '</div>' +
      '<div class="card"><div class="row" style="justify-content:space-between"><b>' + N(cnt('mast')) + ' / ' + N(usable) + ' ' + T('فكرة متقنة', 'concepts mastered', '个考点已掌握') + '</b><span class="cx-leg">' + ['mast', 'prog', 'learn', 'refresh', 'none'].map(k => stChip(k) + '<span class="num">' + N(cnt(k)) + '</span>').join(' ') + '</span></div><div class="bar" style="margin-top:10px"><i style="width:' + (cnt('mast') / Math.max(1, usable) * 100) + '%"></i></div>' +
      '<p class="muted" style="margin-top:10px">' + T('تُحسب الفكرة متقنة عند خمس إجابات صحيحة على الأقل، بثلاث صياغات مختلفة، في يومين مختلفين، وبدقة ٨٠٪. حفظ سؤال واحد لا يكفي.', 'A concept is mastered with at least five correct answers, three different wordings, two different days and 80% accuracy. Remembering one question is not enough.', '至少答对五题、三种不同问法、分布在两天、正确率 80%，才算掌握。只记住一道题不够。') + '</p></div>' +
      (nx.length ? '<div class="sec-h"><h2>' + T('ابدأ بهذه', 'Start with these', '建议先学') + '</h2></div><div class="grid g3">' + nx.map(x => '<a class="card cx-next" href="#/concept/' + x.c.id + '">' + clsChip(x.c) + '<b>' + esc(L(x.c.n)) + '</b><small class="muted">' + esc(L(x.c.r)) + '</small></a>').join('') + '</div>' : '') +
      S.units.map(u => { const ls = u.lessons.filter(l => cs.some(c => c.l === l.id)); return ls.length ? '<div class="sec-h"><h2>' + esc(L(u.title || u.name)) + '</h2></div>' + ls.map(l => '<div class="cx-les"><a class="cx-lt" href="#/lesson/' + l.id + '">' + esc(L(l.title)) + '</a><div class="cx-tiles">' + cs.filter(c => c.l === l.id).map(c => '<a class="cx-tile cst-b-' + by[c.id].st + '" href="#/concept/' + c.id + '"><b>' + esc(L(c.n)) + '</b><span class="cx-pr"><i style="width:' + Math.round(by[c.id].p * 100) + '%"></i></span><small>' + T.apply(null, ST[by[c.id].st]) + (c.a ? ' · ' + N(c.a) + '× ' + T('في الاختبارات', 'in exams', '考过') : '') + '</small></a>').join('') + '</div></div>').join('') : ''; }).join('');
  }

  /* ================================================================ one concept */
  /* small network: what it needs → this concept (laws, lesson, questions) → what it opens */
  function network(c) {
    const node = id => { const x = BY[id], m = mastery(x); return '<a class="nw-n cst-b-' + m.st + '" href="#/concept/' + x.id + '">' + esc(L(x.n)) + '</a>'; };
    const col = (t, a) => '<div class="nw-c"><small>' + t + '</small>' + (a.length ? a.join('') : '<span class="nw-0">' + T('لا شيء', 'Nothing', '无') + '</span>') + '</div>';
    return '<div class="nw">' + col(T('يُبنى على', 'Builds on', '基础'), c.pre.map(node)) + '<div class="nw-c nw-m"><small>' + T('هذه الفكرة', 'This concept', '本考点') + '</small><span class="nw-n me">' + esc(L(c.n)) + '</span><span class="nw-s">' + N(c.f.length) + ' ' + T('قانون', 'law(s)', '个公式') + ' · <a href="#/lesson/' + c.l + '">' + T('الدرس', 'lesson', '课程') + '</a> · ' + N(c.q) + ' ' + T('سؤالًا', 'questions', '题') + '</span></div>' + col(T('يفتح لك', 'Leads to', '可继续学'), c.next.map(node)) + '</div>';
  }
  /* Chinese keywords that really occur in this concept's questions */
  function keywords(c) {
    const W = window.WORDBANK || {}, seen = {}, txt = c.qs.map(x => M().QBY[x[0]]).filter(Boolean).slice(0, 60).map(q => (q.q && q.q.zh) || '').join('\n');
    const list = []; Object.keys(W).forEach(k => Array.isArray(W[k]) && W[k].forEach(w => { if (w[2] && w[2].length > 1 && !seen[w[2]]) { seen[w[2]] = 1; const n = txt.split(w[2]).length - 1; if (n) list.push([w, n]); } }));
    return list.sort((a, b) => b[1] * b[0][2].length - a[1] * a[0][2].length).slice(0, 8).map(x => x[0]);
  }
  function vConcept(v) {
    const id = decodeURIComponent(location.hash.split('?')[0].split('/')[2] || ''), c = BY[id];
    if (!c) { v.innerHTML = '<div class="card"><p>' + T('لم نجد هذه الفكرة.', 'Concept not found.', '未找到该考点。') + '</p><a class="btn" href="#/concepts">' + T('خريطة الأفكار', 'Concept map', '考点地图') + '</a></div>'; return; }
    const l = M().CUR.lessonById[c.l], m = mastery(c), sib = NUM[c.l].filter(x => x !== c && x.q), kw = keywords(c), P0 = C.papers[c.s] || [];
    const Q = c.qs.map(x => M().QBY[x[0]]).filter(Boolean), exam = Q.filter(q => q.src && q.src.k !== 'trial'), past = exam.filter(q => P0.includes(q.src.exam));
    const seenF = {}, words = past.concat(exam).filter(q => { const k = FAM[q.id] || q.id; if (seenF[k]) return false; seenF[k] = 1; return true; }).slice(0, 4);
    const lead = d => pick(c, 1, { d, exam: exam.some(q => (q.d || 2) === d) })[0] || pick(c, 1, { d })[0];
    const ex = [1, 2, 3].map(d => [d, lead(d)]).filter(x => x[1]);
    const zhQ = c.s === 'chinese' ? null : (exam.find(q => q.q.zh && !ex.some(e => e[1] === q.id)) || Q.find(q => q.q.zh));
    const row = (ico, t, body) => '<div class="card cx-sec"><h2>' + ic(ico) + ' ' + t + '</h2>' + body + '</div>';
    v.innerHTML = crumbs('<a href="#/concepts?s=' + c.s + '">' + T('خريطة الأفكار', 'Concept map', '考点地图') + '</a> / <a href="#/lesson/' + c.l + '">' + esc(L(l.title)) + '</a>') +
      '<div class="hero cx-hero"><div class="row">' + clsChip(c) + stChip(m.st) + '<span class="sec-tag">' + ic('book') + FD.sec('series', lg()) + '</span></div><h1>' + esc(L(c.n)) + '</h1><p>' + esc(L(c.r)) + '</p>' +
        '<div class="row"><a class="btn gold" href="#/mastery?c=' + c.id + '">' + ic('target') + ' ' + T('تدرب حتى تتقن', 'Train until you master it', '练到精通') + '</a><button type="button" class="btn line" id="cxP">' + ic('bolt') + ' ' + T('تدرّب على الفكرة', 'Practise this concept', '练习该考点') + '</button><button type="button" class="btn line" id="cxT">' + ic('target') + ' ' + T('اختبار الإتقان', 'Mastery test', '掌握测试') + '</button><a class="btn line" href="#/question-studio?c=' + c.id + '">' + ic('shuffle') + ' ' + T('ولّد أسئلة جديدة', 'Generate new questions', '生成新题') + '</a></div></div>' +
      row('sigma', T('ما الفكرة؟ وما قانونها؟', 'What is it, and which law?', '考点与公式'), laws(c) + '<p><a class="idea-link" href="#/lesson/' + c.l + '">' + T('الشرح الكامل في درس: ', 'Full explanation in the lesson: ', '完整讲解见课程：') + '<b>' + esc(L(l.title)) + '</b> ' + dirA() + '</a></p>') +
      '<div class="grid g2">' + row('check', T('متى تستخدمها؟', 'When to use it', '何时使用'), '<p>' + esc(L(c.r)) + '</p>') +
      row('x', T('متى لا تستخدمها؟', 'When not to use it', '何时不用'), sib.length ? '<ul class="cx-ul">' + sib.slice(0, 3).map(x => '<li>' + T('إذا رأيت: ', 'If you see: ', '如果看到：') + esc(L(x.r)) + ' <a href="#/concept/' + x.id + '">' + esc(L(x.n)) + ' ' + dirA() + '</a></li>').join('') + '</ul>' : '<p class="muted">' + T('هي الفكرة الوحيدة في هذا الدرس.', 'It is the only concept in this lesson.', '本课只有这一个考点。') + '</p>') + '</div>' +
      '<div class="grid g2">' + row('flag', T('الخطأ الشائع', 'Common mistake', '常见错误'), '<p>' + esc(L(c.m)) + '</p>') + row('bolt', T('أسرع طريقة', 'Fastest method', '最快方法'), '<p>' + esc(L(c.t)) + '</p>') + '</div>' +
      (kw.length ? row('hanzi', T('كلمات تدلّ عليها في السؤال الصيني', 'Chinese words that signal it', '题目关键词'), '<div class="cx-kw">' + kw.map(w => '<span><b class="zh" lang="zh">' + esc(w[2]) + '</b><i>' + esc(w[3] || '') + '</i><small>' + esc(lg() === 'ar' ? w[0] : w[1]) + '</small></span>').join('') + '</div>') : '') +
      (words.length > 1 ? row('shuffle', T('كيف تتغيّر الصياغة في الاختبارات؟', 'How the wording changes in exams', '真题中的不同问法'), '<ul class="cx-ul">' + words.map(q => '<li>' + M().R(L(q.q), M().ctxOf(q)) + ' <small class="muted">— ' + esc(exName(q.src.exam)) + '</small></li>').join('') + '</ul>') : '') +
      '<div class="sec-h"><h2>' + T('أمثلة متدرّجة', 'Graded examples', '分级例题') + '</h2></div><div id="cxE"></div>' +
      (zhQ ? '<div class="sec-h"><h2>' + T('مثال كما يأتي بالصينية', 'As it appears in Chinese', '中文原题示例') + '</h2></div><div class="card"><p class="zh" lang="zh" style="font-size:18px">' + MathR.renderText(zhQ.q.zh, { lang: 'zh', ctx: M().ctxOf(zhQ) }) + '</p><details class="lang-orig"><summary>' + T('المعنى', 'Meaning', '释义') + '</summary><div>' + M().R(lg() === 'zh' ? zhQ.q.en : L(zhQ.q), M().ctxOf(zhQ)) + '</div></details><a class="pill" href="#/q/' + encodeURIComponent(zhQ.id) + '">' + T('حلّ هذا السؤال', 'Solve this question', '做这道题') + '</a></div>' : '') +
      '<div id="cxS"></div>' +
      (P0.length ? row('chart', T('ظهورها في الاختبارات الموثّقة', 'In the documented papers', '历年试卷中的出现'), '<div class="cx-scroll">' + chart(c) + '</div><p class="muted">' + (c.a ? N(c.a) + ' ' + T('مرة في ', 'time(s) in ', '次，出现于 ') + N(c.p) + ' / ' + N(P0.length) + ' ' + T('نماذج موثّقة', 'documented papers', '份试卷') : T('لم تظهر في النماذج الموثّقة لدينا، وهي من المنهج.', 'It has not appeared in our documented papers, but it is in the syllabus.', '现有试卷中未出现，但属于大纲内容。')) + '. ' + T('التكرار السابق ليس ضمانًا.', 'Past frequency is not a guarantee.', '历史频率不代表保证。') + '</p>' + (past.length ? '<details><summary>' + T('أسئلة سابقة على هذه الفكرة', 'Past questions on this concept', '该考点历年真题') + ' (' + N(past.length) + ')</summary><ul class="cx-ul">' + past.map(q => '<li><a href="#/q/' + encodeURIComponent(q.id) + '">' + M().R(L(q.q), M().ctxOf(q)) + '</a> <small class="muted">— ' + esc(exName(q.src.exam)) + '</small></li>').join('') + '</ul></details>' : '')) : '') +
      row('network', T('مكانها بين الأفكار', 'Where it fits', '考点关系'), network(c)) +
      row('target', T('إتقانك لها', 'Your mastery', '你的掌握情况'), '<ul class="cx-need">' + [[m.ok, m.need.q, T('إجابات صحيحة', 'correct answers', '答对题数')], [m.w, m.need.w, T('صياغات مختلفة', 'different wordings', '不同问法')], [m.d, m.need.d, T('أيام مختلفة', 'different days', '不同日期')], [Math.round(m.acc * 100), 80, T('٪ دقة', '% accuracy', '% 正确率')]].map(x => '<li class="' + (x[0] >= x[1] ? 'ok' : '') + '">' + ic(x[0] >= x[1] ? 'check' : 'target') + '<b class="num">' + N(Math.min(x[0], 999)) + ' / ' + N(x[1]) + '</b> ' + x[2] + '</li>').join('') + '</ul>');
    const box = v.querySelector('#cxE');
    ex.forEach(([d, qid]) => { const q = M().QBY[qid]; const h = document.createElement('h3'); h.className = 'cx-exh'; h.textContent = [, T('سهل', 'Easy', '简单'), T('متوسط', 'Medium', '中等'), T('متقدّم', 'Advanced', '较难')][d]; box.appendChild(h); const k = M().questionCard(q, {}); k.style.marginBottom = '14px'; box.appendChild(k); });
    v.querySelector('#cxP').onclick = () => practice(pick(c, 10));
    v.querySelector('#cxT').onclick = () => practice(pick(c, Math.min(8, c.qs.length)).sort((a, b) => (M().QBY[a].d || 2) - (M().QBY[b].d || 2)));
    if (!c.q) { v.querySelector('#cxP').disabled = v.querySelector('#cxT').disabled = true; }
    // an applied story with the founder's character, made and checked by the question studio
    if (CSCA.M.chunks.studio) CSCA.need({ ch: ['studio'] }).then(() => { const b = v.querySelector('#cxS'); if (!b || !window.MEEP_STUDIO) return; const s = MEEP_STUDIO.story(c.id); if (!s) return; b.innerHTML = '<div class="sec-h"><h2>' + T('مثال تطبيقي مع بكيل', 'An applied example with Bakeel', '应用示例：Bakeel') + '</h2></div>'; const k = M().questionCard(s, {}); b.appendChild(k); b.insertAdjacentHTML('beforeend', '<p class="muted" style="font-size:13px;margin-top:8px">' + esc(L(FD.storyNote)) + '</p>'); }, () => { });
  }

  const wrap = fn => (v, params) => { if (C) return fn(v, params); const h = location.hash; if (window.MEEP_UI) MEEP_UI.loading(v); load().then(() => { if (location.hash === h) fn(v, params); }, () => { v.innerHTML = '<div class="card ld-err"><p>' + T('تعذّر تحميل بيانات الأفكار. تحقّق من الاتصال ثم أعد المحاولة.', 'Could not load the concepts. Check your connection and try again.', '考点数据加载失败，请检查网络。') + '</p><button class="btn">' + T('أعد المحاولة', 'Try again', '重试') + '</button></div>'; v.querySelector('.btn').onclick = () => M().route(); }); };
  window.MEEP_CONCEPTS = { load, of, similar, pick, mastery, practice, stChip, clsChip, byId: id => BY && BY[id], all: () => C ? C.c : [], ofLesson: l => (NUM && NUM[l]) || [], data: () => C, sameText: (a, b) => !!(DUP && DUP[a] && DUP[a] === DUP[b]), famOf: id => FAM && FAM[id], classOf: id => QCLS && QCLS[id], className: k => C && C.clsN[k] ? L(C.clsN[k]) : '', laws, chart };
  window.MEEP_VIEWS = Object.assign(window.MEEP_VIEWS || {}, { freq: wrap(vFreq), concepts: wrap(vMap), concept: wrap(vConcept) });
})();
/* concept card of one question: the full classification */
(function () {
  'use strict';
  const M = () => window.MEEP, C = window.MEEP_CONCEPTS, lg = () => M().prefs().lang || 'ar', T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e, N = x => M().N(x), L = o => M().L(o), esc = s => M().esc(s), ic = n => window.ICO ? ICO(n) : '';
  /* how the question is asked, read from its own text and options */
  function pattern(q) {
    const t = (q.q.en || q.q.ar || ''), o = q.o.map(x => typeof x === 'object' ? x.en || x.ar : x), num = o.filter(x => /^\$?[-+]?[\d.\\ {}^,/a-z°%]*\$?$/i.test(x) && /\d/.test(x)).length >= 3;
    if (q.img || q.fig || /graph|figure|diagram|shown/i.test(t)) return ['graph', T('قراءة رسم أو شكل', 'Reading a figure', '看图题')];
    if (/correct|incorrect|wrong|true|false|statement|which of the following/i.test(t)) return ['judge', T('الحكم على عبارات أو اختيار الصحيح منها', 'Judging statements', '判断选择')];
    if (/_{2,}|（\s*）|\(\s*\)/.test(t + (q.q.zh || '')) && q.s === 'chinese') return ['gap', T('ملء فراغ', 'Filling a gap', '选词填空')];
    if (num) return ['calc', T('حساب قيمة', 'Calculating a value', '计算求值')];
    if (/range|interval|solution set|domain/i.test(t)) return ['range', T('إيجاد مدى أو مجموعة حل', 'Finding a range or solution set', '求范围')];
    return ['recognise', T('التعرّف على مفهوم أو صيغة', 'Recognising a concept or formula', '概念识别')];
  }
  function skills(q, k) { const a = { graph: [T('قراءة الرسم', 'reading graphs', '读图')], judge: [T('التمييز بين المفاهيم', 'telling concepts apart', '概念辨析')], gap: [T('فهم السياق', 'using context', '理解语境')], calc: [T('التعويض والحساب', 'substituting and calculating', '代入计算')], range: [T('التعامل مع المتباينات', 'working with inequalities', '不等式处理')], recognise: [T('معرفة المفهوم', 'knowing the concept', '掌握概念')] }[k].slice(); if (/\\u\{/.test(JSON.stringify(q.q)) && k === 'calc') a.push(T('ضبط الوحدات', 'handling units', '单位换算')); if (q.d === 3) a.push(T('ربط أكثر من خطوة', 'linking several steps', '多步推理')); if (q.s === 'chinese' || q.lang === 'zh') a.push(T('قراءة الصينية', 'reading Chinese', '中文阅读')); return a; }
  const row = (k, v) => v ? '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>' : '';
  function card(box, q) {
    const c = q.gen ? C.byId(q.gen.c) : C.of(q); if (!c) { box.innerHTML = '<p class="muted">' + T('لم يُصنَّف هذا السؤال بعد.', 'This question is not classified yet.', '本题尚未分类。') + '</p>'; return; }
    const l = M().CUR.lessonById[q.l], u = M().CUR.unitById[l.u], k = pattern(q), ex = (q.src && M().EXAMS[q.src.exam]) || null, tr = !q.src || q.src.k === 'trial', secs = q.gen ? q.gen.secs : Math.round((window.MEEP_ENGINE && MEEP_ENGINE.EXPECT_MS ? MEEP_ENGINE.EXPECT_MS[q.s] || MEEP_ENGINE.EXPECT_MS.math : 75000) / 1000 * [0, .7, 1, 1.4][q.d || 2]), langs = ['ar', 'en', 'zh'].filter(x => q.q[x]).map(x => ({ ar: 'العربية', en: 'English', zh: '中文' }[x])).join(' · ');
    const ver = q.gen ? T('مولّد، وتحقّق النظام من إجابته', 'Generated; answer checked by the system', '生成题，答案已由系统验证') : tr ? T('من إعداد المنصة، وليس من اختبار رسمي', 'Written by the platform, not from an official exam', '平台自编，非官方试题') : ex && ex.kind === 'official' ? T('من مصدر رسمي موثّق', 'From a documented official source', '有据可查的官方来源') : ex && ex.kind === 'recalled' ? T('مسترجع من طلاب بعد الاختبار، وليس منشورًا رسميًا', 'Recalled by students after the exam, not officially published', '考生回忆版，非官方发布') : T('من مصدر موثّق في البنك', 'From a documented source in the bank', '题库中有据可查');
    const sim = q.gen ? C.pick(c, 5) : C.similar(q, 5);
    box.innerHTML = '<p class="cc-t"><b>' + esc(L(c.n)) + '</b> ' + C.stChip(C.mastery(c).st) + C.clsChip(c) + '</p><dl class="cx-dl cc-dl">' + row(T('المادة', 'Subject', '科目'), esc(L(M().SUBJ[q.s].name))) + row(T('الفصل', 'Chapter', '章节'), esc(L(u.title || u.name))) + row(T('الموضوع', 'Topic', '主题'), esc(L(l.title))) + row(T('الموضوع الفرعي', 'Subtopic', '子主题'), esc(L(c.n))) + row(T('رقم الفكرة', 'Concept ID', '考点编号'), '<code dir="ltr">' + c.id + '</code>') + row(T('نمط السؤال', 'Question pattern', '题型'), k[1]) + row(T('المهارات المطلوبة', 'Required skills', '所需能力'), skills(q, k[0]).join(T('، ', ', ', '、'))) + row(T('الصعوبة', 'Difficulty', '难度'), [, T('سهل', 'Easy', '简单'), T('متوسط', 'Medium', '中等'), T('صعب', 'Hard', '较难')][q.d || 2]) + row(T('الزمن المتوقع', 'Expected time', '建议用时'), N(secs) + T(' ثانية', ' s', ' 秒')) + row(T('المصدر', 'Source', '来源'), ex ? esc(L(ex.name)) : T('من إعداد الأكاديمية', 'Made by the academy', '学院自编')) + row(T('سنة الاختبار', 'Exam year', '年份'), ex && ex.date ? String(ex.date).slice(0, 4) : '') + row(T('لغات السؤال', 'Languages', '语言'), langs) + row(T('حالة التحقق', 'Verification', '验证状态'), ver) + '</dl>' +
      '<p><b>' + T('القانون: ', 'Law: ', '公式：') + '</b></p>' + C.laws(c) + '<p>' + ic('target') + ' <b>' + T('كيف تعرف أن السؤال عن هذه الفكرة؟ ', 'How to recognise it: ', '如何识别：') + '</b>' + esc(L(c.r)) + '</p><p>' + ic('flag') + ' <b>' + T('الخطأ الشائع: ', 'Common mistake: ', '常见错误：') + '</b>' + esc(L(c.m)) + '</p>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn sm" href="#/concept/' + c.id + '">' + T('افتح صفحة الفكرة', 'Open the concept', '打开考点') + '</a>' + (sim.length ? '<button type="button" class="btn ghost sm" id="ccS">' + ic('cards') + ' ' + T('أسئلة مشابهة من البنك', 'Similar questions in the bank', '题库相似题') + ' (' + N(sim.length) + ')</button>' : '') + '</div>';
    const b = box.querySelector('#ccS'); if (b) b.onclick = () => C.practice(sim);
  }
  window.MEEP_QXP = Object.assign(window.MEEP_QXP || {}, { card });
  C.pattern = pattern;
})();
