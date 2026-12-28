/* CSCA Academic Academy — study tools built on the learning engine:
   smart practice (adaptive, with reasons), mistake notebook (spaced review), saved questions,
   weekly challenge and weekly report, the virtual lab, placement for all four subjects,
   study plans of 7–90 days that adjust to the student's results, and exam-day reminders (.ics). */
(function () {
  'use strict';
  const M = () => window.MEEP, E = () => window.MEEP_ENGINE, U = () => window.MEEP_UI;
  const ic = (n, c) => window.ICO ? ICO(n, c) : '';
  const lg = () => M().prefs().lang;
  const T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const N = n => M().N(n);
  const DAY = 86400000;
  const SUBS = ['math', 'physics', 'chemistry', 'chinese'];
  const crumbs = label => '<div class="crumbs"><a href="#/home">' + T('لوحتي', 'Dashboard', '主页') + '</a> / ' + label + '</div>';
  const subjName = s => M().L(M().SUBJ[s].name);
  const fmtDate = t => new Date(t).toLocaleDateString(lg() === 'zh' ? 'zh-CN' : lg() === 'ar' ? 'ar' : 'en', { month: 'short', day: 'numeric' });

  /* ================================================================ smart practice */
  function vAdaptive(v, params) {
    const lid = params.get('l'), s = params.get('s');
    const subs = lid ? [M().CUR.lessonById[lid].s] : s && M().SUBJ[s] ? [s] : U().mySubjects();
    const session = { seen: {}, per: {}, n: 0, ok: 0, done: 0, log: [] };
    const goal = 15;
    function pick() {
      if (lid) {
        // one lesson: same rules, restricted to it
        const x = E().mastery(lid), lv = x.lv, d = M().data();
        const td = { none: 1, found: 1, beg: 1, int: 2, adv: 3, ready: 3 }[lv] || 1;
        const pool = M().BANK.filter(q => q.l === lid && !session.seen[q.id]);
        const un = pool.filter(q => !d.ans[q.id]);
        let c = (un.length ? un : pool).filter(q => (q.d || 2) === td); if (!c.length) c = un.length ? un : pool;
        const q = c[Math.floor(Math.random() * c.length)]; if (!q) return null;
        const l = M().CUR.lessonById[lid];
        return { q, reason: x.n ? T('مستواك في هذا الدرس: ' + E().levelName(lv) + ' (' + N(Math.round(x.m * 100)) + '%). الصعوبة تتغيّر حسب إجاباتك.', 'Your level in this lesson: ' + E().levelName(lv) + ' (' + Math.round(x.m * 100) + '%). Difficulty follows your answers.', '本课水平：' + E().levelName(lv) + '（' + Math.round(x.m * 100) + '%）。难度随作答调整。') : T('نبدأ بسؤال سهل في «' + M().L(l.title) + '» لقياس مستواك.', 'Starting with an easy question in “' + M().L(l.title) + '” to measure your level.', '先用一道简单题测测你在「' + M().L(l.title) + '」的水平。') };
      }
      return E().next(subs, session);
    }
    function draw() {
      if (session.done >= goal) return summary();
      const nx = pick();
      if (!nx) { v.innerHTML = crumbs(T('التدريب الذكي', 'Smart practice', '智能练习')) + '<div class="card empty">' + ic('check') + '<p>' + T('لا توجد أسئلة متاحة الآن في هذا الاختيار.', 'No questions available for this choice right now.', '当前没有可用题目。') + '</p></div>'; return; }
      session.seen[nx.q.id] = 1; session.n++;
      v.innerHTML = crumbs(T('التدريب الذكي', 'Smart practice', '智能练习')) +
        '<div class="row" style="justify-content:space-between;gap:12px;margin-bottom:12px;flex-wrap:wrap"><h1 style="margin:0;font-size:22px">' + ic('bolt') + ' ' + T('التدريب الذكي', 'Smart practice', '智能练习') + ' · ' + (lid ? esc(M().L(M().CUR.lessonById[lid].title)) : subs.map(subjName).join(' · ')) + '</h1>' +
        '<span class="pill">' + N(session.done) + ' / ' + N(goal) + ' · ' + ic('check') + ' ' + N(session.ok) + '</span></div><div class="bar" style="margin-bottom:14px"><i style="width:' + session.done / goal * 100 + '%"></i></div>';
      const c = M().questionCard(nx.q, { num: session.done + 1, reason: nx.reason, srs: nx.kind === 'review', onAnswer: ok => { session.done++; if (ok) session.ok++; session.log.push({ q: nx.q, ok, kind: nx.kind }); nb.disabled = false; nb.focus(); } });
      v.appendChild(c);
      v.insertAdjacentHTML('beforeend', '<div class="qnav"><a class="btn ghost" href="#/home">' + T('إنهاء', 'Finish', '结束') + '</a><button class="btn" id="nx" disabled>' + T('السؤال التالي', 'Next question', '下一题') + '</button></div>');
      const nb = v.querySelector('#nx'); nb.onclick = () => { draw(); window.scrollTo(0, 0); };
    }
    function summary() {
      const byL = {}; session.log.forEach(x => { const k = x.q.l; byL[k] = byL[k] || [0, 0]; byL[k][1]++; if (x.ok) byL[k][0]++; });
      v.innerHTML = crumbs(T('التدريب الذكي', 'Smart practice', '智能练习')) + '<div class="card" style="text-align:center;max-width:640px;margin:10px auto"><div class="score-big num">' + N(session.ok) + '/' + N(session.done) + '</div><p class="muted">' + T('انتهت الجلسة. هذا مستواك الآن في المواضيع التي تدرّبت عليها:', 'Session complete. Your level now in the topics you practised:', '本次练习完成。你在练习主题上的当前水平：') + '</p>' +
        '<div class="tl2" style="text-align:start">' + Object.keys(byL).map(l => { const x = E().mastery(l), L0 = M().CUR.lessonById[l]; return '<a href="#/lesson/' + l + '"><span><b>' + esc(M().L(L0.title)) + '</b><small>' + N(byL[l][0]) + '/' + N(byL[l][1]) + ' ' + T('في هذه الجلسة', 'this session', '本次') + '</small></span>' + U().levelChip(x.lv) + '</a>'; }).join('') + '</div>' +
        '<div class="row" style="justify-content:center;gap:8px;margin-top:16px"><a class="btn" href="' + location.hash.replace(/[?&]r=\d+/, '') + (location.hash.includes('?') ? '&' : '?') + 'r=' + Date.now() + '">' + T('جلسة أخرى', 'Another session', '再来一组') + '</a><a class="btn ghost" href="#/home">' + T('لوحتي', 'Dashboard', '主页') + '</a></div></div>';
    }
    draw();
  }

  /* ================================================================ mistake notebook */
  const CATS = [['', T0('كل الأسباب', 'All causes', '全部原因')], ['concept', T0('فهم الفكرة', 'Concept', '概念不清')], ['sign', T0('الإشارة', 'Sign', '符号错误')], ['calc', T0('الحساب', 'Calculation', '计算错误')], ['unit', T0('الوحدات', 'Units', '单位错误')], ['law', T0('اختيار القانون', 'Choosing the law', '公式选错')], ['lang', T0('اللغة الصينية', 'Chinese language', '中文理解')], ['read', T0('قراءة المطلوب', 'Misreading what is asked', '审题失误')], ['time', T0('إدارة الوقت', 'Time management', '时间管理')]];
  function T0(a, e, z) { return { ar: a, en: e, zh: z }; }
  const vNb = (v, params) => U().withIndex(v, () => vNotebook(v, params));
  function vNotebook(v, params) {
    const st = { tab: params.get('tab') || (params.get('due') || location.hash.startsWith('#/review-due') ? 'due' : 'all'), s: params.get('s') || '', cat: '', q: '', d: '' };
    if (location.hash.startsWith('#/saved')) st.tab = 'saved';
    function list() {
      const E0 = E();
      let items;
      if (st.tab === 'saved') items = E0.savedIds().map(id => ({ id, s: M().subjOfId(id), saved: 1 }));
      else items = E0.nbList({ arch: st.tab === 'arch', due: st.tab === 'due' }).filter(x => st.tab === 'skip' ? x.sk : st.tab === 'all' ? !x.sk : true);
      return items.filter(x => {
        const q = M().QBY[x.id]; if (!q) return false;
        if (st.s && q.s !== st.s) return false;
        if (st.d && String(q.d || 2) !== st.d) return false;
        if (st.cat && E().causeOf(q, x) !== st.cat) return false;
        if (st.q) { const k = st.q.toLowerCase(); const hay = [M().L(q.q), q.q.zh, M().L((M().CUR.lessonById[q.l] || {}).title), q.id, E0.note('q:' + q.id), x.note || ''].join(' ').toLowerCase(); if (!hay.includes(k)) return false; }
        return true;
      }).sort((a, b) => st.tab === 'due' ? a.due - b.due : (b.last || b.add || 0) - (a.last || a.add || 0));
    }
    function draw() {
      const E0 = E(), all = E0.nbList({}), due = E0.nbList({ due: true }), arch = E0.nbList({ arch: true }), sv = E0.savedIds();
      const L = list();
      const tabs = [['due', T('مستحقة اليوم', 'Due today', '今日待复习'), due.length], ['all', T('كل الأخطاء', 'All mistakes', '全部错题'), all.filter(x => !x.sk).length], ['skip', T('تجاوزتها', 'Skipped', '跳过的题'), all.filter(x => x.sk).length], ['saved', T('المحفوظة', 'Saved', '收藏'), sv.length], ['arch', T('أتقنتها', 'Mastered', '已掌握'), arch.length]];
      v.innerHTML = crumbs(T('دفتر الأخطاء', 'Mistake notebook', '错题本')) +
        '<h1>' + ic('notebook') + ' ' + T('دفتر الأخطاء', 'Mistake notebook', '错题本') + (lg() === 'ar' ? ' <small class="muted" style="font-size:15px">Mistake Notebook · 错题本</small>' : '') + '</h1>' +
        '<p class="muted">' + T('كل سؤال تخطئ فيه يُحفظ هنا تلقائيًا ويعود إليك بعد ١ ثم ٣ ثم ٧ ثم ١٤ ثم ٣٠ يومًا. إذا أخطأت فيه مرة أخرى يرجع إلى بداية الجدول، وإذا أجبت صحيحًا في كل المراحل ينتقل إلى «أتقنتها».', 'Every question you miss is saved here and returns after 1, 3, 7, 14 and 30 days. Miss it again and it goes back to the start; answer it right at every stage and it moves to “Mastered”.', '每道错题自动保存，并在 1、3、7、14、30 天后再次出现。再次答错会重新开始；每个阶段都答对则移入“已掌握”。') + '</p>' +
        causeBar(all) +
        '<div class="seg" id="nbTabs" role="tablist">' + tabs.map(t => '<button type="button" role="tab" data-t="' + t[0] + '" class="' + (st.tab === t[0] ? 'on' : '') + '" aria-selected="' + (st.tab === t[0]) + '">' + t[1] + ' <span class="num">(' + N(t[2]) + ')</span></button>').join('') + '</div>' +
        '<div class="nbk-tools"><input type="search" id="nbQ" value="' + esc(st.q) + '" placeholder="' + esc(T('ابحث في نص السؤال أو الدرس أو ملاحظاتك…', 'Search question text, lesson or your notes…', '搜索题目、课程或笔记…')) + '" aria-label="' + esc(T('بحث', 'Search', '搜索')) + '">' +
        '<select id="nbS" aria-label="' + esc(T('المادة', 'Subject', '科目')) + '"><option value="">' + T('كل المواد', 'All subjects', '全部科目') + '</option>' + SUBS.map(s => '<option value="' + s + '"' + (st.s === s ? ' selected' : '') + '>' + esc(subjName(s)) + '</option>').join('') + '</select>' +
        '<select id="nbD" aria-label="' + esc(T('الصعوبة', 'Difficulty', '难度')) + '"><option value="">' + T('كل الصعوبات', 'All levels', '全部难度') + '</option>' + [1, 2, 3, 4].map(d => '<option value="' + d + '"' + (st.d === String(d) ? ' selected' : '') + '>' + [, T('سهل', 'Easy', '简单'), T('متوسط', 'Medium', '中等'), T('صعب', 'Hard', '较难'), T('تحدٍّ', 'Challenge', '挑战')][d] + '</option>').join('') + '</select>' +
        (st.tab !== 'saved' ? '<select id="nbC" aria-label="' + esc(T('نوع الخطأ', 'Mistake type', '错误类型')) + '">' + CATS.map(c => '<option value="' + c[0] + '"' + (st.cat === c[0] ? ' selected' : '') + '>' + esc(M().L(c[1])) + '</option>').join('') + '</select>' : '') +
        '<button type="button" class="btn sm" id="nbQuiz"' + (L.length ? '' : ' disabled') + '>' + ic('play') + ' ' + T('اختبرني في هذه الأسئلة', 'Quiz me on these', '用这些题测验') + ' (' + N(Math.min(20, L.length)) + ')</button></div>' +
        '<div id="nbList">' + (L.length ? L.slice(0, 60).map(row).join('') : '<div class="card empty">' + ic(st.tab === 'due' ? 'check' : 'notebook') + '<p>' + (st.tab === 'due' ? T('لا توجد مراجعات مستحقة الآن. أحسنت!', 'Nothing due right now. Well done!', '暂无待复习。') : st.tab === 'saved' ? T('لم تحفظ أي سؤال بعد. اضغط زر الحفظ أعلى أي سؤال.', 'No saved questions yet. Use the bookmark on any question.', '还没有收藏题目。') : T('لا توجد أسئلة هنا بعد.', 'Nothing here yet.', '暂无内容。')) + '</p></div>') + '</div>' +
        (L.length > 60 ? '<p class="muted" style="text-align:center">' + T('يُعرض أول ٦٠ — استخدم البحث والفلاتر.', 'Showing the first 60 — use search and filters.', '仅显示前60条。') + '</p>' : '');
      const $ = s => v.querySelector(s);
      v.querySelectorAll('#nbTabs button').forEach(b => b.onclick = () => { st.tab = b.dataset.t; draw(); });
      $('#nbQ').oninput = e => { st.q = e.target.value.trim(); clearTimeout($('#nbQ')._t); $('#nbQ')._t = setTimeout(() => { const pos = e.target.selectionStart; draw(); const i = $('#nbQ'); i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) { } }, 250); };
      $('#nbS').onchange = e => { st.s = e.target.value; draw(); };
      $('#nbD').onchange = e => { st.d = e.target.value; draw(); };
      if ($('#nbC')) $('#nbC').onchange = e => { st.cat = e.target.value; draw(); };
      $('#nbQuiz').onclick = () => { M().setSession(L.slice(0, 20).map(x => x.id)); location.hash = '#/practice?ids=1&n=' + Math.min(20, L.length) + '&srs=1'; };
      v.querySelectorAll('.nbk-item').forEach(el => {
        const id = el.dataset.id;
        const qq = el.querySelector('.nbk-q'); if (qq) qq.onclick = () => openReview(el, id);
        const tg = el.querySelector('select.nbk-tag'); if (tg) tg.onchange = () => { E().nbSet(id, { tag: tg.value }); };
        const ar = el.querySelector('[data-a="arch"]'); if (ar) ar.onclick = () => { E().nbSet(id, { arch: 1, mastered: Date.now() }); draw(); };
        const un = el.querySelector('[data-a="unarch"]'); if (un) un.onclick = () => { E().nbSet(id, { arch: 0, st: 0, due: Date.now() }); draw(); };
        const rm = el.querySelector('[data-a="rm"]'); if (rm) rm.onclick = () => { if (confirm(T('حذف هذا السؤال من الدفتر؟', 'Remove this question from the notebook?', '从错题本删除？'))) { E().nbRemove(id); draw(); } };
        const us = el.querySelector('[data-a="unsave"]'); if (us) us.onclick = () => { E().toggleSave(id); draw(); };
        const nt = el.querySelector('[data-a="note"]'); if (nt) nt.onclick = () => M().noteBox(el, 'q:' + id);
      });
    }
    function causeBar(all) {
      const c = {}; let n = 0; all.forEach(x => { const q = M().QBY[x.id]; if (!q || x.sk) return; const k = E().causeOf(q, x); c[k] = (c[k] || 0) + 1; n++; }); if (n < 3) return '';
      return '<div class="card cz-bar"><div class="row" style="justify-content:space-between"><b>' + T('الأسباب المحتملة لأخطائك', 'Likely causes of your mistakes', '错误的可能原因') + '</b><a class="btn sm" href="#/remedy">' + ic('target') + ' ' + T('التحليل والتدريب العلاجي', 'Analysis and remedial practice', '分析与针对训练') + '</a></div><div class="chips">' + CATS.slice(1).filter(k => c[k[0]]).sort((a, b) => c[b[0]] - c[a[0]]).map(k => '<a class="chip" href="#/remedy?c=' + k[0] + '" style="text-decoration:none">' + esc(M().L(k[1])) + ' <b class="num">' + N(c[k[0]]) + '</b></a>').join('') + '</div></div>';
    }
    function row(x) {
      const q = M().QBY[x.id], l = M().CUR.lessonById[q.l], d = M().data(), r = d.ans[q.id];
      const L8 = 'ABCDEFGH', stage = x.st || 0;
      const stem = q.s === 'chinese' ? '<span class="zh">' + M().R(q.q.zh, 'none') + '</span>' : M().R(M().L(q.q), M().ctxOf(q));
      const meta = x.saved ? '' : '<div class="row muted" style="font-size:13px"><span>' + (x.sk ? ic('flag') + ' ' + T('تركته بلا إجابة في اختبار', 'Left blank in an exam', '考试中未作答') : ic('x') + ' ' + T('أخطأت ', 'Missed ', '错 ') + N(x.w || 1) + T(' مرة', '×', ' 次')) + '</span>' + (x.sk ? '' : '<a href="#/remedy?c=' + E().causeOf(q, x) + '">' + ic('target') + ' ' + T('تدريب علاجي', 'Remedial practice', '针对训练') + '</a>') +
        (x.sel != null ? '<span>' + T('إجابتك: ', 'Your answer: ', '你的答案：') + '<b>' + L8[x.sel] + '</b> · ' + T('الصحيحة: ', 'Correct: ', '正确：') + '<b>' + L8[q.a] + '</b></span>' : '') +
        '<span>' + ic('calendar') + ' ' + fmtDate(x.add || x.last) + '</span>' +
        (x.arch ? '<span class="pill ok">' + T('أُتقن', 'Mastered', '已掌握') + '</span>' : '<span>' + ic('refresh') + ' ' + (x.due <= Date.now() ? '<b style="color:var(--gold-ink)">' + T('مستحقة الآن', 'due now', '现在') + '</b>' : T('المراجعة: ', 'Review: ', '复习：') + fmtDate(x.due)) + '</span><span class="nbk-st" title="' + esc(T('مرحلة المراجعة', 'Review stage', '复习阶段')) + '">' + E().SRS.map((_, i) => '<i class="' + (i < stage ? 'on' : '') + '"></i>').join('') + '</span>') + '</div>';
      return '<div class="card nbk-item" data-id="' + q.id + '"><div class="row" style="justify-content:space-between"><div class="row" style="gap:6px">' + M().srcPill(q) + M().diffPill(q) + '<a class="pill" href="#/lesson/' + l.id + '" style="text-decoration:none">' + esc(subjName(q.s)) + ' · ' + esc(M().L(l.title)) + '</a></div>' +
        '<div class="row" style="gap:6px">' + (x.saved ? '<button type="button" class="qt-b on" data-a="unsave" aria-label="' + esc(T('إلغاء الحفظ', 'Unsave', '取消收藏')) + '">' + ic('bookmark') + '</button>' : '<select class="nbk-tag" aria-label="' + esc(T('نوع الخطأ', 'Mistake type', '错误类型')) + '">' + CATS.map((c, i) => '<option value="' + c[0] + '"' + ((x.tag || '') === c[0] ? ' selected' : '') + '>' + (i ? esc(M().L(c[1])) : x.sk ? T('السبب…', 'Cause…', '原因…') : T('محتمل: ', 'Likely: ', '可能：') + esc(M().L(CATS.find(z => z[0] === E().causeOf(q, x))[1]))) + '</option>').join('') + '</select>' +
          '<button type="button" class="qt-b" data-a="note" aria-label="' + esc(T('ملاحظة', 'Note', '笔记')) + '">' + ic('note') + '</button>' + (x.arch ? '<button type="button" class="qt-b" data-a="unarch">' + ic('refresh') + '<span>' + T('أعد للمراجعة', 'Review again', '重新复习') + '</span></button>' : '<button type="button" class="qt-b" data-a="arch" title="' + esc(T('أتقنته — انقله للأرشيف', 'Mastered — archive it', '已掌握')) + '">' + ic('archive') + '</button>') +
          '<button type="button" class="qt-b" data-a="rm" aria-label="' + esc(T('حذف', 'Remove', '删除')) + '">' + ic('x') + '</button>') + '</div></div>' +
        '<div class="nbk-q" role="button" tabindex="0">' + stem + '</div>' + meta + (E().note('q:' + q.id) ? '<div class="muted" style="font-size:13.5px">' + ic('note') + ' ' + esc(E().note('q:' + q.id)) + '</div>' : '') + (r && !x.saved ? '' : '') + '</div>';
    }
    function openReview(el, id) {
      const q = M().QBY[id]; if (el.querySelector('.qcard')) { el.querySelector('.qcard').remove(); return; }
      const c = M().questionCard(q, { num: '↻', srs: true, onAnswer: () => setTimeout(draw, 1600) }); c.style.marginTop = '10px'; el.appendChild(c);
    }
    draw();
  }

  /* ================================================================ weekly challenge */
  function vWeekly(v, params) {
    const subs = U().mySubjects(); let s = params.get('s'); if (!SUBS.includes(s)) s = subs[0];
    const wk = E().weekKey(), key = wk + ':' + s, d = M().data(), prev = (d.wk || {})[key];
    const qs = E().weeklySet(s);
    const head = crumbs(T('تحدّي الأسبوع', 'Weekly challenge', '每周挑战')) + '<h1>' + ic('trophy') + ' ' + T('تحدّي الأسبوع', 'Weekly challenge', '每周挑战') + ' <span class="pill num">' + wk + '</span></h1>' +
      '<p class="muted">' + T('١٢ سؤالًا من اختبارات وكتب سابقة، يختارها النظام بنفس الطريقة لكل الطلاب في هذا الأسبوع. محاولة واحدة تُحتسب، ويمكنك المراجعة بعدها.', '12 questions from past exams and textbooks, chosen the same way for every student this week. One attempt counts; you can review afterwards.', '本周所有学生相同的12道真题与教材题。只计一次成绩，之后可复习。') + '</p>' +
      '<div class="chips" style="margin-bottom:14px">' + SUBS.map(x => '<a class="chip' + (x === s ? ' on' : '') + '" href="#/weekly?s=' + x + '" style="text-decoration:none">' + esc(subjName(x)) + ((d.wk || {})[wk + ':' + x] ? ' ✓' : '') + '</a>').join('') + '</div>';
    if (!qs.length) { v.innerHTML = head + '<p class="muted">' + T('لا توجد أسئلة اختبارات كافية في هذه المادة.', 'Not enough past-exam questions in this subject.', '该科真题不足。') + '</p>'; return; }
    if (prev) {
      v.innerHTML = head + '<div class="card" style="text-align:center"><div class="score-big num">' + N(prev.score) + '/' + N(prev.total) + '</div><p class="muted">' + T('نتيجتك هذا الأسبوع · الوقت ', 'Your score this week · time ', '本周成绩 · 用时 ') + N(Math.round(prev.ms / 60000)) + T(' دقيقة', ' min', ' 分钟') + '</p><p>' + T('تحدٍّ جديد يبدأ يوم الاثنين.', 'A new challenge starts on Monday.', '新挑战周一开始。') + '</p></div><h2 class="dsec">' + T('مراجعة الأسئلة', 'Review', '复习') + '</h2><div id="wr"></div>';
      const box = v.querySelector('#wr'); qs.forEach((q, i) => { const c = M().questionCard(q, { num: i + 1, review: { sel: (prev.sel || [])[i] } }); c.style.marginBottom = '12px'; box.appendChild(c); });
      return;
    }
    const sel = new Array(qs.length).fill(null); let cur = 0; const t0 = Date.now();
    function draw() {
      v.innerHTML = head + '<div class="row" style="justify-content:space-between;margin-bottom:10px"><b>' + N(cur + 1) + ' / ' + N(qs.length) + '</b><span class="muted">' + N(sel.filter(x => x != null).length) + T(' مُجاب', ' answered', ' 已答') + '</span></div>';
      v.appendChild(M().questionCard(qs[cur], { num: cur + 1, mock: { sel: sel[cur], onSelect: k => { sel[cur] = k; draw(); } } }));
      v.insertAdjacentHTML('beforeend', '<div class="qnav"><button class="btn ghost" id="pv"' + (cur ? '' : ' disabled') + '>' + M().t('prev') + '</button>' + (cur < qs.length - 1 ? '<button class="btn" id="nx">' + M().t('next') + '</button>' : '<button class="btn gold" id="fin">' + T('سلّم التحدي', 'Submit', '提交') + '</button>') + '</div>');
      const q = s2 => v.querySelector(s2);
      q('#pv').onclick = () => { cur--; draw(); };
      if (q('#nx')) q('#nx').onclick = () => { cur++; draw(); };
      if (q('#fin')) q('#fin').onclick = () => {
        if (sel.includes(null) && !confirm(T('لم تجب عن ', 'You left ', '还有 ') + N(sel.filter(x => x == null).length) + T(' سؤالًا. سلّم الآن؟', ' unanswered. Submit now?', ' 题未答，确定提交？'))) return;
        let score = 0; qs.forEach((qq, i) => { if (sel[i] != null) { const ok = sel[i] === qq.a; if (ok) score++; M().record(qq, ok, { sel: sel[i] }); } });
        d.wk = d.wk || {}; d.wk[key] = { score, total: qs.length, ms: Date.now() - t0, sel, t: Date.now() }; M().save();
        E().checkBadges(); vWeekly(v, params);
      };
    }
    draw();
  }

  /* ================================================================ weekly report */
  function vWeek(v) {
    U().withIndex(v, () => {
      const a = E().weekStats(0), b = E().weekStats(1), d = M().data(), subs = U().mySubjects();
      const delta = (x, y, pct) => { if (x == null || y == null) return ''; const dd = pct ? Math.round((x - y) * 100) : x - y; return dd === 0 ? '<small class="muted">=</small>' : '<small style="color:' + (dd > 0 ? 'var(--ok)' : 'var(--bad)') + '">' + (dd > 0 ? '▲ ' : '▼ ') + N(Math.abs(dd)) + (pct ? '%' : '') + '</small>'; };
      const mastered = Object.values(d.nb || {}).filter(x => x.mastered && Date.now() - x.mastered < 7 * DAY).length;
      const newMistakes = Object.values(d.nb || {}).filter(x => x.add && Date.now() - x.add < 7 * DAY).length;
      const weak = []; subs.forEach(s => E().lessonsOf(s).forEach(l => { const x = E().mastery(l.id); if (x.n >= 3 && E().levelIndex(x.lv) <= 1) weak.push({ l, x }); }));
      weak.sort((p, q) => p.x.m - q.x.m);
      const kpi = U().kpi;
      v.innerHTML = crumbs(T('تقريري الأسبوعي', 'Weekly report', '每周报告')) + '<div class="row" style="justify-content:space-between"><h1>' + ic('trend') + ' ' + T('تقريري الأسبوعي', 'My weekly report', '我的每周报告') + '</h1><span class="row no-print" style="gap:8px"><a class="btn ghost sm" target="_blank" rel="noopener" href="' + U().tgShare(T('تقريري الأسبوعي في أكاديمية الشرق الأوسط لاختبار CSCA: الأسئلة ' + N(a.q) + '، الدقة ' + (a.acc == null ? '—' : N(Math.round(a.acc * 100)) + '%') + '، الدقائق ' + N(a.m) + '، ' + 'الدروس المكتملة: ' + N(a.l) + '.', 'My week at Middle East CSCA Academy: questions ' + a.q + ', accuracy ' + (a.acc == null ? '—' : Math.round(a.acc * 100) + '%') + ', minutes ' + a.m + ', ' + 'lessons finished: ' + a.l + '.', '我在中东 CSCA 学院的本周学习：' + a.q + '题，正确率' + (a.acc == null ? '—' : Math.round(a.acc * 100) + '%') + '，' + a.m + '分钟，完成' + a.l + '课。')) + '">' + ic('send') + ' ' + T('أرسله في تيليجرام', 'Send on Telegram', '发送到 Telegram') + '</a><button class="btn ghost sm" onclick="window.print()">' + ic('print') + ' ' + T('اطبع / PDF', 'Print / PDF', '打印') + '</button></span></div>' +
        '<p class="muted">' + T('آخر ٧ أيام مقارنة بالأسبوع الذي قبله. كل الأرقام من نشاطك الفعلي.', 'The last 7 days compared with the week before. Every number comes from your own activity.', '最近7天与前一周对比，全部来自你的实际学习。') + '</p>' +
        '<div class="dg dg-kpi">' + kpi('calendar', T('أيام دراسة', 'Study days', '学习天数'), N(a.days) + ' / ٧'.replace('٧', N(7)), delta(a.days, b.days)) + kpi('layers', T('أسئلة', 'Questions', '题目'), N(a.q), delta(a.q, b.q)) +
        kpi('target', T('الدقة', 'Accuracy', '正确率'), a.acc == null ? '—' : N(Math.round(a.acc * 100)) + '%', delta(a.acc, b.acc, true)) + kpi('clock', T('دقائق', 'Minutes', '分钟'), N(a.m), delta(a.m, b.m)) + kpi('book', T('دروس أكملتها', 'Lessons done', '完成课程'), N(a.l), delta(a.l, b.l)) + '</div>' +
        '<div class="dg dg-2"><section class="card"><h2 class="h3">' + ic('notebook') + ' ' + T('دفتر الأخطاء هذا الأسبوع', 'Notebook this week', '本周错题本') + '</h2><p>' + T('أخطاء جديدة: ', 'New mistakes: ', '新错题：') + '<b>' + N(newMistakes) + '</b> · ' + T('أتقنتها بالمراجعة: ', 'Mastered by review: ', '复习掌握：') + '<b>' + N(mastered) + '</b> · ' + T('مستحقة الآن: ', 'Due now: ', '待复习：') + '<b>' + N(E().dueCount()) + '</b></p>' +
        '<h2 class="h3" style="margin-top:16px">' + ic('timer') + ' ' + T('الاختبارات التجريبية', 'Mock exams', '模考') + '</h2>' + (a.mocks.length ? '<ul>' + a.mocks.map(m => '<li>' + esc(subjName(m.s)) + ': <b class="num">' + N(m.score) + '/' + N(m.total) + '</b></li>').join('') + '</ul>' : '<p class="muted">' + T('لا اختبارات هذا الأسبوع.', 'None this week.', '本周没有模考。') + '</p>') + '</section>' +
        '<section class="card"><h2 class="h3">' + ic('alert') + ' ' + T('ركّز الأسبوع القادم على', 'Focus next week on', '下周重点') + '</h2>' + (weak.length ? '<div class="tl2">' + weak.slice(0, 5).map(({ l, x }) => '<a href="#/adaptive?l=' + l.id + '"><span><b>' + esc(M().L(l.title)) + '</b><small>' + esc(subjName(l.s)) + '</small></span><b class="num">' + N(Math.round(x.m * 100)) + '%</b></a>').join('') + '</div>' : '<p class="muted">' + T('لا توجد مواضيع ضعيفة واضحة بعد — استمر في التدريب.', 'No clear weak topics yet — keep practising.', '暂无明显薄弱主题。') + '</p>') + '</section></div>' +
        '<section class="card"><h2 class="h3">' + ic('chart') + ' ' + T('الجاهزية التقديرية لكل مادة', 'Estimated readiness by subject', '各科预估准备度') + '</h2><p class="muted" style="font-size:13px">' + T('تقدير غير رسمي من إجاباتك وصعوبة الأسئلة، مع هامش الخطأ. ليس درجة متوقعة مضمونة.', 'An unofficial estimate from your answers and question difficulty, with its margin. Not a guaranteed score.', '根据作答与难度的非官方估算，含误差范围。') + '</p>' +
        subs.map(s => { const r = E().readiness(s); return '<div style="margin:10px 0"><div class="row" style="justify-content:space-between"><b>' + esc(subjName(s)) + '</b><span class="num">' + (r.n < 8 ? '—' : N(r.score) + ' ± ' + N(r.margin)) + '</span></div><div class="bar"><i style="width:' + (r.n < 8 ? 0 : r.score) + '%;background:' + M().SUBJ[s].color + '"></i></div><small class="muted">' + N(r.seen) + '/' + N(r.lessons) + T(' درسًا تدرّبت عليه · ', ' lessons practised · ', ' 课已练 · ') + N(r.n) + T(' إجابة', ' answers', ' 次作答') + '</small></div>'; }).join('') + '</section>';
    });
  }

  /* ================================================================ virtual lab */
  const FD = window.MEEP_FOUNDER;
  function vLab(v, params) {
    const meta = (M().DATA.simMeta || {}), sims = window.SIMS || {};
    const keys = Object.keys(sims);
    const want = params.get('sim');
    const subjOfSim = k => { const ls = (meta[k] || {}).l || []; const l = ls.map(x => M().CUR.lessonById[x]).find(Boolean); return l ? l.s : (((window.SIM_GUIDE || {})[k] || [])[0] || '')[0] === 'm' ? 'math' : 'physics'; };
    const title = k => { const t = (meta[k] || {}).t; if (t) return typeof t === 'string' ? t : M().L(t); const l = ((meta[k] || {}).l || []).map(x => M().CUR.lessonById[x]).find(Boolean); return l ? M().L(l.title) : k; };
    let cur = want && sims[want] ? want : null, filt = params.get('s') || '', q = '';
    function draw() {
      if (cur) return open(cur);
      const list = keys.filter(k => (!filt || subjOfSim(k) === filt) && (!q || (title(k) + ' ' + k + ' ' + ((meta[k] || {}).l || []).map(l => M().L((M().CUR.lessonById[l] || {}).title || '')).join(' ')).toLowerCase().includes(q.toLowerCase())));
      v.innerHTML = crumbs(FD.sec('lab', lg())) + '<h1>' + ic('lab') + ' ' + FD.sec('lab', lg()) + ' <small class="h1-s">' + T('التجارب التفاعلية', 'Interactive experiments', '互动实验') + '</small></h1>' +
        '<p class="muted">' + N(keys.length) + ' ' + T('تجربة تفاعلية. غيّر القيم وشاهد النتيجة والرسم مباشرة، ثم افتح الدرس المرتبط وحل أسئلته.', 'interactive experiments. Change the values and watch the result and graph live, then open the linked lesson and practise.', '个互动实验。调节参数，实时观察结果与图像，再打开相关课程练习。') + '</p>' +
        '<div class="nbk-tools"><input type="search" id="lbQ" value="' + esc(q) + '" placeholder="' + esc(T('ابحث عن تجربة…', 'Search experiments…', '搜索实验…')) + '" aria-label="' + esc(T('بحث', 'Search', '搜索')) + '"><div class="chips">' + [['', T('الكل', 'All', '全部')]].concat(SUBS.map(x => [x, subjName(x)])).map(c => '<button type="button" class="chip' + (filt === c[0] ? ' on' : '') + '" data-f="' + c[0] + '">' + esc(c[1]) + '</button>').join('') + '</div></div>' +
        '<div class="grid g3">' + list.map(k => { const s = subjOfSim(k), ls = (meta[k] || {}).l || []; return '<a class="card lab-c" href="#/lab?sim=' + k + '" style="--c:' + M().SUBJ[s].color + '"><span class="dsj-ic" style="background:' + M().SUBJ[s].color + '">' + ic(M().SUBJ[s].ico) + '</span><b>' + esc(title(k)) + '</b><small class="muted">' + (ls.length ? esc(M().L((M().CUR.lessonById[ls[0]] || {}).title || '')) : esc(subjName(s))) + '</small></a>'; }).join('') + '</div>';
      v.querySelector('#lbQ').oninput = e => { q = e.target.value; clearTimeout(v._t); v._t = setTimeout(() => { draw(); const i = v.querySelector('#lbQ'); i.focus(); i.setSelectionRange(q.length, q.length); }, 200); };
      v.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filt = b.dataset.f; draw(); });
    }
    function open(k) {
      const G = (window.SIM_GUIDE || {})[k], gl = G && G[0].split('.')[0], ls = [...new Set(((meta[k] || {}).l || []).concat(gl || []))].map(x => M().CUR.lessonById[x]).filter(Boolean).sort((a, b) => (b.id === gl) - (a.id === gl)), l = ls[0], s = l ? l.s : subjOfSim(k), c = l ? (window.LESSONS || {})[l.id] || {} : {};
      const ctx = l ? (l.ctx || ({ math: 'math', physics: 'phys', chemistry: 'chem' })[l.s]) : 'phys';
      v.innerHTML = crumbs('<a href="#/lab">' + T('المختبر', 'Lab', '实验室') + '</a> / ' + esc(title(k))) +
        '<div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px"><h1 style="margin:0">' + esc(title(k)) + '</h1><div class="row" style="gap:8px"><button type="button" class="btn ghost sm" id="lbReset">' + ic('refresh') + ' ' + T('إعادة ضبط', 'Reset', '重置') + '</button><a class="btn ghost sm" href="#/lab">' + T('كل التجارب', 'All experiments', '全部实验') + '</a></div></div>' +
        '<div class="dg lb-pg" style="margin-top:14px"><section class="card"><div id="labMount" class="lsim"></div></section><section class="card lb-in">' +
        (G ? '<h2 class="h3">' + ic('target') + ' ' + T('جرّب هذا', 'Try this', '试一试') + '</h2><p class="lb-try">' + esc(T(G[1], G[2], G[3])) + '</p><p class="muted" style="font-size:13px">' + T('حرّك المنزلقات أو غيّر الاختيارات، وراقب الرسم والقيم في اللوحة. زر «إعادة ضبط» يعيد القيم الأولى.', 'Move the sliders or change the choices, and watch the drawing and the values in the panel. “Reset” brings back the first values.', '拖动滑块或更改选项，观察图形与面板数值。“重置”恢复初始值。') + '</p>' : '') +
        '<h2 class="h3">' + ic('book') + ' ' + T('هدف التجربة', 'Objective', '实验目的') + '</h2><p>' + (l ? T('فهم «', 'Understand “', '理解「') + esc(M().L(l.title)) + T('» بتغيير المتغيرات ومشاهدة أثرها.', '” by changing the variables and watching their effect.', '」：改变变量并观察效果。') : T('استكشف العلاقة بين المتغيرات.', 'Explore how the variables relate.', '探索变量关系。')) + '</p>' +
        (c.f && c.f.length ? '<h2 class="h3">' + ic('sigma') + ' ' + T('القانون', 'The law', '公式') + '</h2><div class="asst-f">' + c.f.slice(0, 4).map(f => '<div>' + MathR.renderMath(f.m, { lang: lg(), ctx }) + (f.l ? ' <small class="muted">' + esc(M().L(f.l)) + '</small>' : '') + '</div>').join('') + '</div>' : '') +
        (c.tip ? '<p class="muted" style="margin-top:10px">' + ic('bulb') + ' ' + M().R(M().L(c.tip), ctx) + '</p>' : '') +
        (l ? '<h2 class="h3" style="margin-top:14px">' + ic('help') + ' ' + T('سؤال بعد التجربة', 'Follow-up question', '实验后提问') + '</h2><div id="labQ"></div><div class="row" style="gap:8px;margin-top:10px"><a class="btn sm" href="#/lesson/' + l.id + '">' + ic('book') + ' ' + T('افتح الدرس', 'Open the lesson', '打开课程') + '</a><a class="btn ghost sm" href="#/adaptive?l=' + l.id + '">' + ic('bolt') + ' ' + T('تدرّب على الدرس', 'Practise the lesson', '练习本课') + '</a>' + (G ? '<a class="btn ghost sm" href="#/concept/' + G[0] + '">' + ic('network') + ' ' + T('أسئلة هذه الفكرة', 'Questions on this idea', '本考点题目') + '</a>' : '') + '</div>' : '') + '</section></div>';
      let stop = null;
      const mount = () => {
        if (stop) { try { stop(); } catch (e) { } stop = null; }
        const box = v.querySelector('#labMount'); box.innerHTML = '';
        const api = { lang: lg(), t: M().t, R: (x, c2) => M().Rtag(x, c2 || ctx), N: M().N, L: M().L };
        try { stop = sims[k].mount(box, api) || null; } catch (e) { console.error(e); box.innerHTML = '<p class="muted">' + esc(e.message) + '</p>'; }
      };
      mount(); M().setCleanup(() => { if (stop) try { stop(); } catch (e) { } });
      v.querySelector('#lbReset').onclick = mount;
      if (l) {
        const load = () => { const of = window.MEEP_CONCEPTS && G ? M().BANK.filter(x => x.l === l.id && (x.d || 2) <= 2 && (MEEP_CONCEPTS.of(x) || {}).id === G[0]) : [], any = M().BANK.filter(x => x.l === l.id), low = any.filter(x => (x.d || 2) <= 2), pool = of.length ? of : low.length ? low : any; const qq = pool[Math.floor(Math.random() * pool.length)]; if (qq) v.querySelector('#labQ').appendChild(M().questionCard(qq, { num: '?' })); };
        CSCA.need({ units: [l.u], ch: ['concepts'] }).then(() => MEEP_CONCEPTS.load()).then(load, () => { });
      }
    }
    draw();
  }

  /* ================================================================ placement, all four subjects */
  function placementSet(s) {
    const pool = M().BANK.filter(q => q.s === s && !q.passage), out = [], usedL = {};
    const sh = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
    const isExam = q => q.src && q.src.k !== 'trial' ? 1 : 0;
    [[1, 3], [2, 4], [3, 3]].forEach(([d, n]) => {
      const cand = sh(pool.filter(q => (q.d || 2) === d)).sort((p, q) => isExam(q) - isExam(p));
      for (const q of cand) { if (n <= 0) break; if (usedL[q.l]) continue; usedL[q.l] = 1; out.push(q); n--; }
      for (const q of cand) { if (n <= 0) break; if (!out.includes(q)) { out.push(q); n--; } }
    });
    for (const q of sh(pool)) { if (out.length >= 10) break; if (!out.includes(q)) out.push(q); }
    return out.slice(0, 10).sort((a, b) => (a.d || 2) - (b.d || 2));
  }
  function vPlacement(v, params) {
    const s = params.get('s');
    if (!SUBS.includes(s)) {
      const last = M().data().place || {}, old = M().data().placement || {};
      v.innerHTML = crumbs(T('تحديد المستوى', 'Placement test', '水平测试')) + '<h1>' + ic('target') + ' ' + T('اختبر مستواك مجانًا', 'Free placement test', '免费水平测试') + '</h1>' +
        '<p class="muted">' + T('١٠ أسئلة متدرّجة لكل مادة (٣ سهلة، ٤ متوسطة، ٣ صعبة)، من أسئلة الاختبارات السابقة أولًا. تحصل على مستواك في المادة والدروس التي تحتاج مراجعتها، وتُعدَّل خطتك تلقائيًا.', '10 graded questions per subject (3 easy, 4 medium, 3 hard), past-exam questions first. You get your level, the lessons to review, and your plan adjusts.', '每科10道分级题（3易4中3难），优先真题。获得水平、需复习的课程，并自动调整计划。') + '</p>' +
        '<div class="grid g4">' + SUBS.map(id => { const sj = M().SUBJ[id], r = last[id] || (old[id] ? { score: old[id].score } : null); return '<a class="card subj-card" href="#/placement?s=' + id + '"><div class="row" style="justify-content:space-between"><span class="sym" style="background:' + sj.color + '">' + ic(sj.ico) + '</span>' + (r ? '<span class="pill ok num">' + N(r.score) + '/10</span>' : '') + '</div><h3>' + esc(M().L(sj.name)) + '</h3><div class="muted">' + T('١٠ أسئلة · نحو ١٥ دقيقة', '10 questions · about 15 min', '10题 · 约15分钟') + '</div>' + (r && r.lv ? U().levelChip(r.lv) : '') + '<span class="btn" style="margin-top:12px">' + (r ? T('أعد الاختبار', 'Retake', '重新测试') : T('ابدأ', 'Start', '开始')) + '</span></a>'; }).join('') + '</div>';
      return;
    }
    const qs = placementSet(s), sel = {}; let i = 0;
    function draw() {
      if (i >= qs.length) return result();
      v.innerHTML = crumbs('<a href="#/placement">' + T('تحديد المستوى', 'Placement', '水平测试') + '</a> / ' + esc(subjName(s))) + '<div class="row" style="justify-content:space-between;margin-bottom:12px"><b>' + N(i + 1) + ' / ' + N(qs.length) + '</b><div class="bar" style="flex:1;max-width:400px"><i style="width:' + (i / qs.length * 100) + '%"></i></div></div>';
      v.appendChild(M().questionCard(qs[i], { num: i + 1, mock: { sel: sel[i], onSelect: k => { sel[i] = k; nb.disabled = false; } } }));
      v.insertAdjacentHTML('beforeend', '<div class="qnav"><button class="btn ghost" id="pv"' + (i ? '' : ' disabled') + '>' + M().t('prev') + '</button><button class="btn" id="nx"' + (sel[i] == null ? ' disabled' : '') + '>' + (i === qs.length - 1 ? T('أنهِ واعرض النتيجة', 'Finish & see result', '交卷') : M().t('next')) + '</button></div>');
      const nb = v.querySelector('#nx'); nb.onclick = () => { i++; draw(); window.scrollTo(0, 0); };
      v.querySelector('#pv').onclick = () => { if (i) { i--; draw(); } };
    }
    function result() {
      let score = 0, w = 0, wt = 0; const weak = {};
      qs.forEach((q, k) => { const ok = sel[k] === q.a; M().record(q, ok, { sel: sel[k] }); const d = q.d || 2; wt += d; if (ok) { score++; w += d; } else weak[q.l] = 1; });
      const pct = w / wt, lv = pct < 0.3 ? 'found' : pct < 0.5 ? 'beg' : pct < 0.7 ? 'int' : pct < 0.85 ? 'adv' : 'ready';
      const d = M().data(); d.place = d.place || {}; d.place[s] = { score, lv, pct: Math.round(pct * 100), t: Date.now() };
      d.placement = Object.assign({}, d.placement || {}, { [s]: { score, lvl: Math.min(2, Math.max(0, E().levelIndex(lv) - 1)), at: Date.now() } });
      M().save();
      if (d.plan && d.plan.v === 2) MEEP_PLAN.adjust();
      const weakL = Object.keys(weak).map(id => M().CUR.lessonById[id]).filter(Boolean);
      const advice = { found: T('ابدأ بالدروس التأسيسية بالترتيب مع ١٠ أسئلة سهلة بعد كل درس.', 'Start with the foundation lessons in order, with 10 easy questions after each.', '按顺序学习基础课，每课后做10道简单题。'), beg: T('ركّز على شرح الدروس ثم تدرّب تدريجيًا من السهل إلى المتوسط.', 'Focus on the lesson explanations, then practise from easy to medium.', '先学懂课程，再由易到中练习。'), int: T('أساسك جيد. راجع الدروس التي أخطأت فيها ثم ابدأ الاختبارات التجريبية القصيرة.', 'Good base. Review the lessons you missed, then start short mock exams.', '基础不错，复习错题课程后开始短模考。'), adv: T('مستوى متقدم. تدرّب على الأسئلة الصعبة والاختبارات الكاملة بالوقت.', 'Advanced. Practise hard questions and full timed exams.', '高级水平，练习难题与完整计时模考。'), ready: T('مستوى ممتاز. حافظ عليه باختبار كامل أسبوعيًا ومراجعة الأخطاء.', 'Excellent. Keep it with a weekly full exam and mistake review.', '优秀，每周一次完整模考并复习错题。') }[lv];
      v.innerHTML = crumbs('<a href="#/placement">' + T('تحديد المستوى', 'Placement', '水平测试') + '</a> / ' + esc(subjName(s))) +
        '<div class="card" style="text-align:center;max-width:640px;margin:10px auto 18px"><div class="score-big num">' + N(score) + '/' + N(qs.length) + '</div><h2 style="margin:6px 0">' + T('مستواك المبدئي: ', 'Your starting level: ', '你的起始水平：') + U().levelChip(lv) + '</h2><p>' + advice + '</p><p class="muted" style="font-size:13px">' + T('هذا تقدير من ١٠ أسئلة فقط، ويتحسّن مع كل سؤال تحله.', 'An estimate from 10 questions only; it improves with every question you answer.', '仅基于10道题的估计，会随练习更新。') + '</p>' +
        '<div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><a class="btn gold" href="#/plan">' + ic('calendar') + ' ' + T('خطتي الدراسية', 'My study plan', '我的计划') + '</a>' + SUBS.filter(x => x !== s && !(d.place || {})[x]).slice(0, 1).map(x => '<a class="btn ghost" href="#/placement?s=' + x + '">' + T('المادة التالية: ', 'Next subject: ', '下一科：') + esc(subjName(x)) + '</a>').join('') + '</div></div>' +
        (weakL.length ? '<div class="card" style="max-width:640px;margin:0 auto 18px"><h3>' + T('دروس أنصحك بمراجعتها', 'Lessons to review', '建议复习的课程') + '</h3><ul>' + weakL.map(l => '<li><a href="#/lesson/' + l.id + '">' + esc(M().L(l.title)) + '</a></li>').join('') + '</ul></div>' : '') +
        '<h3>' + T('مراجعة الإجابات', 'Review answers', '答案回顾') + '</h3><div id="plrev"></div>';
      const box = v.querySelector('#plrev'); qs.forEach((q, k) => { const c = M().questionCard(q, { num: k + 1, review: { sel: sel[k] } }); c.style.marginBottom = '12px'; box.appendChild(c); });
    }
    draw();
  }

  /* ================================================================ study plans 7–90 days, adjusting to results */
  const PLAN_LEN = [7, 14, 30, 60, 90];
  function lessonsFor(s) { const d = M().data(), self = ((d.prof || {}).self || {})[s]; return E().lessonsOf(s).filter(l => !d.les[l.id]); }
  function create(p, days) {
    const d = M().data(); p = p || d.prof || {}; const subs = (p.subjects && p.subjects.length) ? p.subjects : SUBS;
    const left = p.examDate ? Math.round((new Date(p.examDate + 'T00:00:00') - new Date(new Date().toDateString())) / DAY) : null;
    if (!days) days = left != null && left > 0 ? (PLAN_LEN.find(x => x >= left) || 90) : 30;
    if (left != null && left > 0) days = Math.min(days, left);
    days = Math.max(3, Math.min(90, days));
    const daily = +p.daily || 60, perDayQ = Math.max(8, Math.round(daily / 3.5)), lessonsPerDay = daily >= 90 ? 2 : 1;
    const queues = {}; subs.forEach(s => { queues[s] = lessonsFor(s).map(l => l.id); });
    // weak subjects first: lower readiness → more slots
    const weight = {}; subs.forEach(s => { const r = E().readiness(s), pl = ((d.place || {})[s] || {}).pct; weight[s] = 1.5 - (r.n >= 8 ? r.r : pl != null ? pl / 100 : 0.4); });
    const learnDays = Math.max(1, Math.round(days * (days <= 14 ? 0.55 : 0.7)));
    const out = []; const credit = {}; subs.forEach(s => credit[s] = 0);
    for (let i = 0; i < days; i++) {
      const tasks = [], lastDays = days - i;
      if (i < learnDays) {
        for (let k = 0; k < lessonsPerDay; k++) {
          subs.forEach(s => credit[s] += weight[s]);
          const s = subs.filter(x => queues[x].length).sort((a, b) => credit[b] - credit[a])[0];
          if (s) { credit[s] -= subs.length; const id = queues[s].shift(); tasks.push({ type: 'lesson', id }); tasks.push({ type: 'practice', s, l: id, n: Math.round(perDayQ / lessonsPerDay) }); }
        }
        if (!tasks.length) tasks.push({ type: 'adaptive', s: subs[i % subs.length], n: perDayQ });
        if (i % 3 === 2) tasks.push({ type: 'review' });
        if (i % 7 === 6) tasks.push({ type: 'mock', s: subs[Math.floor(i / 7) % subs.length], short: 1 });
      } else {
        const s = subs[(i - learnDays) % subs.length];
        tasks.push(lastDays <= 3 || (i - learnDays) % 2 === 0 ? { type: 'mock', s } : { type: 'adaptive', s, n: perDayQ });
        tasks.push({ type: 'review' });
        if (lastDays === 1) tasks.push({ type: 'night', s });
      }
      out.push({ tasks });
    }
    d.plan = { v: 2, start: M().today(), days: out, n: days, subjects: subs, daily, examDate: p.examDate || '', done: {}, t: Date.now() };
    M().save();
    return d.plan;
  }
  /* re-plan the remaining days from today with what the student has finished and how they are doing */
  function adjust() {
    const d = M().data(); if (!d.plan || d.plan.v !== 2) return;
    const idx = M().planDayIndex(), left = d.plan.n - Math.max(0, idx);
    if (left < 2) return;
    const kept = d.plan.days.slice(0, Math.max(0, idx)), done = d.plan.done, start = d.plan.start;
    const p = Object.assign({}, d.prof || {}, { subjects: d.plan.subjects, daily: d.plan.daily, examDate: d.plan.examDate });
    const np = create(p, left);
    d.plan = Object.assign(np, { start, days: kept.concat(np.days), n: kept.length + np.days.length, done, adjusted: Date.now() });
    M().save();
  }
  /* once a day, before anything is done today: lessons that were planned for past days and not finished move into the days that remain */
  function catchUp() {
    const d = M().data(), p = d.plan; if (!p || p.v !== 2) return 0; const idx = M().planDayIndex(); if (idx < 1 || idx >= p.n - 1 || (p.adjusted && new Date(p.adjusted).toDateString() === new Date().toDateString())) return 0;
    if (Object.keys(p.done || {}).some(k => k.split(/[^0-9]/)[0] === String(idx))) return 0;
    const ahead = new Set(p.days.slice(idx).flatMap(x => x.tasks).filter(x => x.type === 'lesson').map(x => x.id)), miss = new Set(p.days.slice(0, idx).flatMap(x => x.tasks).filter(x => x.type === 'lesson' && !d.les[x.id] && !ahead.has(x.id)).map(x => x.id));
    if (!miss.size) return 0; adjust(); return miss.size;
  }
  const TL = x => {
    const L = M().L;
    if (x.type === 'lesson') { const l = M().CUR.lessonById[x.id]; return l ? [ic('book'), T('درس: ', 'Lesson: ', '课程：') + L(l.title), '#/lesson/' + x.id, subjName(l.s)] : null; }
    if (x.type === 'practice') return [ic('pencil'), T('تدريب: ', 'Practice: ', '练习：') + (x.l ? L(M().CUR.lessonById[x.l].title) : subjName(x.s)) + ' (' + N(x.n) + ')', '#/practice?s=' + x.s + (x.l ? '&l=' + x.l : '') + '&n=' + x.n, subjName(x.s)];
    if (x.type === 'adaptive') return [ic('bolt'), T('تدريب ذكي: ', 'Smart practice: ', '智能练习：') + subjName(x.s), '#/adaptive?s=' + x.s, subjName(x.s)];
    if (x.type === 'review') return [ic('refresh'), T('مراجعة دفتر الأخطاء', 'Mistake notebook review', '错题复习'), '#/notebook?tab=due', ''];
    if (x.type === 'mock') return [ic('timer'), (x.short ? T('اختبار قصير: ', 'Short exam: ', '短模考：') : T('اختبار تجريبي كامل: ', 'Full mock exam: ', '完整模考：')) + subjName(x.s), '#/mock/' + x.s + (x.short ? '?mode=short' : ''), subjName(x.s)];
    if (x.type === 'night') return [ic('moon'), T('مراجعة ليلة الاختبار: ', 'Exam-night review: ', '考前复习：') + subjName(x.s), '#/review?s=' + x.s, subjName(x.s)];
    return null;
  };
  function vPlan(v, params) {
    const d = M().data();
    if (!d.plan || d.plan.v !== 2 || params.get('new')) return setup(v, params);
    const p = d.plan, di = M().planDayIndex();
    let doneC = 0, totC = 0; p.days.forEach((dd, i) => dd.tasks.forEach((x, j) => { totC++; if (isDone(p, i, j, x)) doneC++; }));
    const left = p.examDate ? Math.round((new Date(p.examDate + 'T00:00:00') - new Date(new Date().toDateString())) / DAY) : null;
    const behind = p.days.slice(0, Math.max(0, di)).reduce((a, dd, i) => a + dd.tasks.filter((x, j) => !isDone(p, i, j, x)).length, 0);
    const startD = new Date(p.start + 'T00:00:00');
    const view = params.get('v') || 'list';
    v.innerHTML = crumbs(T('خطة الدراسة', 'Study plan', '学习计划')) +
      '<div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px"><h1 style="margin:0">' + ic('calendar') + ' ' + T('خطتي الدراسية', 'My study plan', '我的学习计划') + ' <span class="pill num">' + N(p.n) + T(' يومًا', ' days', ' 天') + '</span></h1>' +
      '<div class="row no-print" style="gap:8px;flex-wrap:wrap"><div class="seg"><a href="#/plan" class="' + (view === 'list' ? 'on' : '') + '" style="text-decoration:none;padding:6px 12px">' + T('المهام', 'Tasks', '任务') + '</a><a href="#/plan?v=cal" class="' + (view === 'cal' ? 'on' : '') + '" style="text-decoration:none;padding:6px 12px">' + T('التقويم', 'Calendar', '日历') + '</a></div>' +
      '<button class="btn ghost sm" id="plAdj">' + ic('refresh') + ' ' + T('عدّل الخطة حسب أدائي', 'Adjust to my results', '按成绩调整') + '</button><button class="btn ghost sm" id="plIcs">' + ic('bell') + ' ' + T('تذكيرات في التقويم', 'Calendar reminders', '日历提醒') + '</button><button class="btn ghost sm" onclick="window.print()">' + ic('print') + '</button><a class="btn ghost sm" href="#/plan?new=1">' + T('خطة جديدة', 'New plan', '新计划') + '</a></div></div>' +
      '<div class="dg dg-kpi" style="margin-top:14px">' + U().kpi('check', T('المنجز', 'Done', '完成'), N(doneC) + ' / ' + N(totC), '<div class="bar"><i style="width:' + doneC / Math.max(1, totC) * 100 + '%"></i></div>') + U().kpi('calendar', T('اليوم', 'Today', '今天'), di >= 0 && di < p.n ? N(di + 1) + ' / ' + N(p.n) : '—', fmtDate(Date.now())) +
      U().kpi('timer', T('موعد الاختبار', 'Exam', '考试'), left == null ? '—' : N(Math.max(0, left)), left == null ? '<a href="#/start">' + T('حدّده', 'Set it', '设置') + '</a>' : T('يومًا متبقيًا', 'days left', '天')) + U().kpi('clock', T('وقتك اليومي', 'Daily time', '每日时长'), N(p.daily) + T(' د', ' min', ' 分'), '<a href="#/start">' + T('غيّر', 'Change', '修改') + '</a>') +
      U().kpi('alert', T('متأخر', 'Behind', '落后'), N(behind), behind ? T('مهام من أيام سابقة', 'tasks from past days', '项') : T('أنت في الموعد', 'on track', '进度正常'), behind > 3 ? 'hot' : '') + '</div>' +
      (p.adjusted ? '<p class="muted" style="font-size:13px">' + ic('refresh') + ' ' + T('عُدّلت الخطة آخر مرة ', 'Last adjusted ', '最近调整 ') + fmtDate(p.adjusted) + '</p>' : '') +
      (view === 'cal' ? calendar(p, startD, di) : '<div class="plan-days">' + p.days.map((dd, i) => { const dt = new Date(startD); dt.setDate(dt.getDate() + i);
        return '<div class="pday ' + (i === di ? 'today' : i < di ? 'past' : '') + '" id="pd' + i + '"><h4><span>' + T('اليوم ', 'Day ', '第') + N(i + 1) + (lg() === 'zh' ? '天' : '') + '</span><span class="muted">' + fmtDate(dt) + '</span></h4>' +
          dd.tasks.map((x, j) => { const tl = TL(x); if (!tl) return ''; const dn = isDone(p, i, j, x); return '<div class="task' + (dn ? ' done' : '') + '"><input type="checkbox" data-k="' + i + ':' + j + '"' + (dn ? ' checked' : '') + (x.type === 'lesson' ? ' disabled' : '') + ' aria-label="' + esc(tl[1]) + '"><a href="' + tl[2] + '">' + tl[0] + ' ' + esc(tl[1]) + '</a></div>'; }).join('') + '</div>'; }).join('') + '</div>');
    v.querySelectorAll('.task input[data-k]').forEach(c => c.onchange = () => { p.done[c.dataset.k] = c.checked ? 1 : 0; p.t = Date.now(); M().save(); c.closest('.task').classList.toggle('done', c.checked); });
    v.querySelector('#plAdj').onclick = () => { adjust(); M().toast(T('عُدّلت الأيام المتبقية حسب أدائك', 'Remaining days adjusted to your results', '已按成绩调整剩余天数')); vPlan(v, new URLSearchParams(view === 'cal' ? 'v=cal' : '')); };
    v.querySelector('#plIcs').onclick = () => ics(p);
    const td = v.querySelector('.pday.today'); if (td) setTimeout(() => td.scrollIntoView({ block: 'center' }), 60);
  }
  function isDone(p, i, j, x) { if (x.type === 'lesson') return !!M().data().les[x.id]; return !!(p.done && p.done[i + ':' + j]); }
  function calendar(p, startD, di) {
    const first = new Date(startD); first.setDate(1);
    const end = new Date(startD); end.setDate(end.getDate() + p.n - 1);
    let html = '', cur = new Date(first);
    const wd = [0, 1, 2, 3, 4, 5, 6].map(k => new Date(2024, 0, 7 + k).toLocaleDateString(lg() === 'zh' ? 'zh-CN' : lg(), { weekday: 'short' }));
    while (cur <= end) {
      const m = cur.getMonth(), y = cur.getFullYear(), days = new Date(y, m + 1, 0).getDate(), off = new Date(y, m, 1).getDay();
      html += '<section class="card cal"><h3>' + new Date(y, m, 1).toLocaleDateString(lg() === 'zh' ? 'zh-CN' : lg(), { month: 'long', year: 'numeric' }) + '</h3><div class="cal-g">' + wd.map(w => '<b>' + w + '</b>').join('') + '<span></span>'.repeat(off);
      for (let dd = 1; dd <= days; dd++) {
        const dt = new Date(y, m, dd), i = Math.round((dt - startD) / DAY), day = p.days[i];
        const isExam = p.examDate && dt.toDateString() === new Date(p.examDate + 'T00:00:00').toDateString();
        if (!day) { html += '<span class="cal-d' + (isExam ? ' exam' : '') + '"><i>' + N(dd) + '</i>' + (isExam ? '<small>' + T('الاختبار', 'Exam', '考试') + '</small>' : '') + '</span>'; continue; }
        const tot = day.tasks.length, dn = day.tasks.filter((x, j) => isDone(p, i, j, x)).length;
        html += '<a class="cal-d in' + (i === di ? ' today' : '') + (dn === tot ? ' full' : '') + (isExam ? ' exam' : '') + '" href="#/plan" data-i="' + i + '"><i>' + N(dd) + '</i><small>' + N(dn) + '/' + N(tot) + '</small>' + (day.tasks.some(x => x.type === 'mock') ? '<em>' + ic('timer') + '</em>' : '') + '</a>';
      }
      html += '</div></section>';
      cur = new Date(y, m + 1, 1);
    }
    return '<div class="cal-wrap">' + html + '</div>';
  }
  function setup(v, params) {
    const d = M().data(), p = d.prof || {}, left = p.examDate ? Math.round((new Date(p.examDate + 'T00:00:00') - new Date(new Date().toDateString())) / DAY) : null;
    const rec = left != null && left > 0 ? (PLAN_LEN.find(x => x >= left) || 90) : 30;
    v.innerHTML = crumbs(T('خطة الدراسة', 'Study plan', '学习计划')) + '<h1>' + ic('calendar') + ' ' + T('اختر مدة خطتك', 'Choose your plan length', '选择计划时长') + '</h1>' +
      '<p class="muted">' + T('تُبنى الخطة من موادك ووقتك اليومي وموعد اختبارك ومستواك، وتعطي الأولوية للمواد الأضعف. يمكنك تعديلها في أي وقت، وتتعدّل تلقائيًا بعد اختبار تحديد المستوى.', 'Built from your subjects, daily time, exam date and level, with more time for weaker subjects. Change it any time; it adjusts after placement tests.', '根据科目、每日时长、考试日期与水平生成，弱科多排时间，可随时调整。') + '</p>' +
      '<div class="ob-grid" style="grid-template-columns:repeat(5,1fr)">' + PLAN_LEN.map(n => '<label class="ob-opt sm"><input type="radio" name="pl" value="' + n + '"' + (n === rec ? ' checked' : '') + '><b class="num">' + N(n) + '</b><small>' + T('يومًا', 'days', '天') + '</small>' + (n === rec && left != null ? '<small class="pill" style="margin-top:4px">' + T('مقترحة', 'suggested', '推荐') + '</small>' : '') + '</label>').join('') + '</div>' +
      '<div class="card"><p>' + T('المواد: ', 'Subjects: ', '科目：') + '<b>' + U().mySubjects().map(subjName).join('، ') + '</b> · ' + T('الوقت اليومي: ', 'Daily time: ', '每日：') + '<b class="num">' + N(p.daily || 60) + T(' دقيقة', ' min', ' 分钟') + '</b> · ' + T('الاختبار: ', 'Exam: ', '考试：') + '<b>' + (p.examDate || T('غير محدد', 'not set', '未设置')) + '</b> <a href="#/start">' + T('غيّر', 'Change', '修改') + '</a></p>' +
      '<p class="muted">' + T('اختبارك بعد يوم أو يومين أو ثلاثة؟', 'Exam in one, two or three days?', '一到三天后就考试？') + ' <a href="#/final">' + esc(MEEP_FOUNDER.sec('final', lg())) + '</a></p>' +
      '<button class="btn gold" id="plGo">' + ic('spark') + ' ' + T('أنشئ خطتي', 'Create my plan', '生成计划') + '</button></div>';
    v.querySelector('#plGo').onclick = () => { const n = +v.querySelector('input[name="pl"]:checked').value; create(null, n); M().toast(T('أُنشئت خطتك', 'Plan created', '计划已生成')); location.hash = '#/plan'; };
  }
  /* calendar file for exam day and daily study reminders — the student's own calendar app does the reminding, no server */
  function ics(p) {
    const pad = n => String(n).padStart(2, '0'), dt = x => x.getFullYear() + pad(x.getMonth() + 1) + pad(x.getDate());
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Middle East Academy//CSCA plan//AR', 'CALSCALE:GREGORIAN'];
    const start = new Date(p.start + 'T00:00:00'), uid = Date.now();
    const time = (M().data().prof || {}).remind || '19:00', [hh, mm] = time.split(':');
    p.days.forEach((dd, i) => {
      const x = new Date(start); x.setDate(x.getDate() + i); if (x < new Date(new Date().toDateString())) return;
      const sum = dd.tasks.map(TL).filter(Boolean).map(t => t[1]).join(' · ').replace(/[,;\\]/g, ' ');
      lines.push('BEGIN:VEVENT', 'UID:meep-' + uid + '-' + i + '@middleeast.stream', 'DTSTAMP:' + dt(new Date()) + 'T000000Z', 'DTSTART:' + dt(x) + 'T' + hh + mm + '00', 'DURATION:PT' + (p.daily || 60) + 'M',
        'SUMMARY:' + T('دراسة CSCA — اليوم ', 'CSCA study — day ', 'CSCA 学习 第') + (i + 1), 'DESCRIPTION:' + sum.slice(0, 600), 'URL:https://middleeast.stream/csca/#/plan', 'BEGIN:VALARM', 'TRIGGER:-PT10M', 'ACTION:DISPLAY', 'DESCRIPTION:CSCA', 'END:VALARM', 'END:VEVENT');
    });
    if (p.examDate) lines.push('BEGIN:VEVENT', 'UID:meep-exam-' + uid + '@middleeast.stream', 'DTSTAMP:' + dt(new Date()) + 'T000000Z', 'DTSTART;VALUE=DATE:' + p.examDate.replace(/-/g, ''), 'SUMMARY:' + T('اختبار CSCA', 'CSCA exam', 'CSCA 考试'), 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:CSCA', 'END:VALARM', 'END:VEVENT');
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'csca-plan.ics'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  window.MEEP_PLAN = { create, adjust, catchUp, TL }; window.MEEP_CATS = CATS;
  window.MEEP_VIEWS = Object.assign(window.MEEP_VIEWS || {}, {
    adaptive: vAdaptive, notebook: vNb, 'review-due': vNb, saved: vNb, weekly: vWeekly, week: vWeek, lab: vLab, placement: vPlacement, plan: vPlan
  });
})();
