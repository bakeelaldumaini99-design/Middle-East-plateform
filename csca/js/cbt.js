/* CSCA Academic Academy — computer-based exam simulator and results report.
   Format from published guides (Shanghai government CSCA guide, GDUFS, CCNU): mathematics, physics and
   chemistry 48 multiple-choice questions in 60 minutes; Chinese 80 questions in 90 minutes; scored out of 100.
   This is a practice simulation, not an official exam.
   Modes: full (official length), short (a third, same pace), custom (questions, time, chapters, difficulty,
   source), past paper replay, completed training edition of an incomplete paper. Practice-with-solutions is a separate mode and never mixes with a simulation. */
(function () {
  'use strict';
  const M = () => window.MEEP, E = () => window.MEEP_ENGINE, U = () => window.MEEP_UI;
  const ic = (n, c) => window.ICO ? ICO(n, c) : '';
  const lg = () => M().prefs().lang;
  const T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const N = n => M().N(n);
  const SUBS = ['math', 'physics', 'chemistry', 'chinese'];
  const L8 = 'ABCDEFGH';
  const subjName = s => M().L(M().SUBJ[s].name);
  const crumbs = label => '<div class="crumbs"><a href="#/mocks">' + T('الاختبارات التجريبية', 'Mock exams', '模拟考试') + '</a> / ' + label + '</div>';
  const mmss = ms => { ms = Math.max(0, ms); const m = Math.floor(ms / 60000), s = Math.floor(ms % 60000 / 1000); return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); };
  const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const FMT = () => M().MOCK_FMT;
  /* an exam left unfinished in the previous version of the simulator continues here */
  function saved() {
    const sv = M().safeGet(M().rk('mock'));
    if (sv && !sv.cbt && sv.sig && Array.isArray(sv.ids)) {
      const [s, ex] = sv.sig.split('|'); if (!M().SUBJ[s]) return null;
      const f = FMT()[s], min = ex ? Math.max(5, Math.round(f.min * sv.ids.length / f.n)) : f.min;
      const up = { cbt: 1, h: '#/mock/' + s + (ex ? '?exam=' + ex : ''), sig: sv.sig, s, mode: ex ? 'paper' : 'full', exam: ex || null, ids: sv.ids, min, instant: !!sv.instant, sel: sv.sel || sv.ids.map(() => null), flags: (sv.flags || []).map(x => x ? 1 : 0), qt: sv.ids.map(() => 0), visits: sv.ids.map(() => 0), cur: sv.cur || 0, left: sv.left || min * 60000, started: Date.now() };
      M().rsSet('mock', up); return up;
    }
    return sv;
  }

  /* ---------------------------------------------------------------- choosing questions */
  /* official-length paper: chapters weighted by how often they appeared in past papers, difficulty about 30/50/20,
     past-exam questions first, no question twice, passage questions kept with their passage */
  function buildPaper(s, n, opt) {
    opt = opt || {};
    let pool = M().BANK.filter(q => q.s === s && (!opt.units || opt.units.includes((M().CUR.lessonById[q.l] || {}).u)) && (!opt.d || opt.d.includes(q.d || 2)) && (!opt.examOnly || (q.src && q.src.k !== 'trial')));
    const D = M().data(); if (opt.fresh) { const un = pool.filter(q => !D.ans[q.id]); if (un.length >= n) pool = un; }
    if (!pool.length) return [];
    const want = { 1: Math.round(n * 0.3), 2: Math.round(n * 0.4), 4: Math.round(n * 0.05) }; want[3] = n - want[1] - want[2] - want[4];
    const byL = {}; pool.forEach(q => (byL[q.l] = byL[q.l] || []).push(q));
    Object.values(byL).forEach(a => { sh(a); a.sort((x, y) => ((y.src && y.src.k !== 'trial') ? 1 : 0) - ((x.src && x.src.k !== 'trial') ? 1 : 0)); });
    const ls = Object.keys(byL), w = l => 1 + Math.sqrt(((M().DATA.n.lesson || {})[l] || {}).e || 0);
    const out = [], used = new Set(), cnt = { 1: 0, 2: 0, 3: 0, 4: 0 };
    let guard = 0;
    while (out.length < n && guard++ < n * 40) {
      // weighted pick of a lesson
      const tot = ls.reduce((a, l) => a + (byL[l].length ? w(l) : 0), 0); if (!tot) break;
      let r = Math.random() * tot, l = ls[0]; for (const x of ls) { if (!byL[x].length) continue; r -= w(x); if (r <= 0) { l = x; break; } }
      const arr = byL[l]; let k = arr.findIndex(q => cnt[q.d || 2] < want[q.d || 2] && !used.has(q.id)); if (k < 0) k = arr.findIndex(q => !used.has(q.id)); if (k < 0) { arr.length = 0; continue; }
      const q = arr.splice(k, 1)[0];
      if (q.passage) { // whole passage together
        const grp = pool.filter(x => x.passage === q.passage && !used.has(x.id)).slice(0, Math.max(1, n - out.length));
        grp.forEach(x => { used.add(x.id); out.push(x); cnt[x.d || 2]++; }); continue;
      }
      used.add(q.id); out.push(q); cnt[q.d || 2]++;
    }
    // order like a paper: by chapter order then difficulty, passages grouped
    const ord = {}; let i = 0; M().SUBJ[s].units.forEach(u => u.lessons.forEach(l => { ord[l.id] = i++; }));
    return out.slice(0, n).sort((a, b) => (a.passage ? 1e4 : 0) - (b.passage ? 1e4 : 0) || (ord[a.l] - ord[b.l]) || ((a.d || 2) - (b.d || 2)));
  }

  /* ---------------------------------------------------------------- mocks page */
  function vMocks(v) {
    const d = M().data(), bySub = Object.assign({}, M().DATA.n.paper || {}), EX = M().EXAMS;
    const sv = saved();
    const resume = (() => { if (!sv || !sv.sig || !sv.cbt) return ''; const [ss] = sv.sig.split('|'); if (!M().SUBJ[ss]) return ''; const done = (sv.sel || []).filter(x => x != null).length;
      return '<div class="card" style="border:2px solid var(--gold-a);margin-bottom:16px"><h3 style="margin-top:0">' + ic('refresh') + ' ' + T('لديك اختبار غير مكتمل', 'You have an unfinished exam', '你有未完成的模考') + '</h3><p class="muted">' + esc(subjName(ss)) + ' — ' + N(done) + ' / ' + N((sv.ids || []).length) + ' · ' + T('الوقت المتبقي ', 'time left ', '剩余 ') + mmss(sv.left || 0) + '</p><div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn" href="' + esc(sv.h) + '">' + T('أكمل من حيث توقفت', 'Continue', '继续') + '</a><button type="button" class="btn ghost" id="mkDrop">' + T('احذفه وابدأ من جديد', 'Discard it', '放弃') + '</button></div></div>'; })();
    const hist = (d.mocks || []).slice().reverse().slice(0, 20);
    v.innerHTML = '<div class="crumbs"><a href="#/home">' + T('لوحتي', 'Dashboard', '主页') + '</a> / ' + T('الاختبارات التجريبية', 'Mock exams', '模拟考试') + '</div>' +
      '<h1>' + ic('timer') + ' ' + T('محاكي الاختبار الحاسوبي', 'Computer-based exam simulator', '机考模拟器') + '</h1>' +
      '<p class="muted">' + T('مؤقّت ثابت، لوحة أسئلة، تعليم للمراجعة، حفظ تلقائي حتى لو أُغلقت الصفحة، تنبيهات الوقت، شاشة مراجعة قبل التسليم، وتسليم تلقائي. لا تظهر الحلول أثناء الاختبار.', 'Fixed timer, question palette, flag for review, autosave even if the page closes, time warnings, a review screen before submitting, and automatic submission. No solutions during the exam.', '固定计时、题号面板、标记复查、自动保存、时间提醒、交卷前检查与自动交卷。考试中不显示解析。') + '</p>' +
      '<p class="muted" style="font-size:13px">' + ic('info') + ' ' + T('عدد الأسئلة والوقت مأخوذان من أدلة الاختبار المنشورة (٤٨ سؤالًا في ٦٠ دقيقة للرياضيات والفيزياء والكيمياء، و٨٠ سؤالًا في ٩٠ دقيقة للصينية، والدرجة من ١٠٠). هذه محاكاة للتدريب وليست اختبارًا رسميًا.', 'Question count and time follow the published exam guides (48 questions in 60 minutes for mathematics, physics and chemistry; 80 in 90 minutes for Chinese; scored out of 100). This is a practice simulation, not an official exam.', '题量与时长参照公开的考试指南（数理化48题60分钟，中文80题90分钟，满分100）。本模拟仅供练习，非官方考试。') + '</p>' + resume +
      '<div class="grid g4">' + SUBS.map(s => { const S = M().SUBJ[s], f = FMT()[s]; return '<div class="card subj-card"><span class="sym" style="background:' + S.color + '">' + ic(S.ico) + '</span><h3>' + esc(subjName(s)) + '</h3><div class="muted num">' + N(f.n) + T(' سؤالًا · ', ' questions · ', ' 题 · ') + N(f.min) + T(' دقيقة', ' min', ' 分钟') + '</div>' +
        '<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><a class="btn sm" href="#/mock/' + s + '?mode=full&new=1">' + T('اختبار كامل', 'Full exam', '完整模考') + '</a><a class="btn ghost sm" href="#/mock/' + s + '?mode=short&new=1">' + T('قصير', 'Short', '短卷') + ' (' + N(Math.round(f.n / 3)) + ')</a><a class="btn ghost sm" href="#/mock/' + s + '?mode=custom">' + T('مخصّص', 'Custom', '自定义') + '</a></div></div>'; }).join('') + '</div>' +
      '<a class="card sr-b" href="#/series"><span class="sym">' + ic('layers') + '</span><span><b>' + T(N(M().DATA.n.mocks) + ' نموذجًا كاملًا بالشكل المنشور للاختبار', M().DATA.n.mocks + ' full practice papers in the published format', M().DATA.n.mocks + ' 套完整模拟卷（按公布的考试形式）') + '</b><small>' + T('نماذج ثابتة من إعداد المنصة، بأقل تكرار ممكن بينها. ليست اختبارات رسمية ولا سابقة.', 'Fixed papers made by the platform with as little overlap as possible. Not official or past papers.', '平台自编固定试卷，重复率尽可能低。非官方试题，非历年真题。') + '</small></span><span class="go">' + (lg() === 'ar' ? '←' : '→') + '</span></a>' +
      '<div class="sec-h"><h2>' + ic('target') + ' ' + T('اختبارات موجّهة', 'Focused exams', '专项模考') + '</h2></div><div class="grid g4">' + [['exam-mode?m=mistakes', 'notebook', T('من أخطائي', 'From my mistakes', '错题模考'), T('دفتر أخطائك بصيغة اختبار مؤقت', 'Your notebook as a timed exam', '限时重做错题')], ['exam-mode?m=freq', 'flameq', T('الأفكار المتكررة', 'High-frequency', '高频考点'), T('الأكثر ظهورًا في النماذج الموثقة', 'Most seen in documented papers', '试卷中出现最多')], ['exam-mode?m=speed', 'bolt', T('اختبار السرعة', 'Speed test', '限时速练'), T('١٥ سؤالًا بزمن أضيق', '15 questions, less time', '15题，用时更紧')], ['placement', 'target', T('تحديد المستوى', 'Placement', '水平测试'), T('١٠ أسئلة لكل مادة', '10 questions per subject', '每科10题')]].map(x => '<a class="card md-c" href="#/' + x[0] + '">' + ic(x[1]) + '<b>' + x[2] + '</b><small class="muted">' + x[3] + '</small></a>').join('') + '</div>' +
      '<div id="axList"></div>' +
      '<div class="sec-h"><h2>' + ic('star') + ' ' + T('نماذج الدورات السابقة', 'Papers of past sessions', '往届考试试卷') + '</h2></div>' +
      '<p class="muted">' + T('كل نموذج مصنّف حسب مصدره وعدد أسئلته الفعلي. النماذج الناقصة تبقى كما وصلت، وبجانبها نسخة تدريبية مكتملة: الأسئلة المضافة فيها من إعداد المنصة ويظهر مصدر كل سؤال فوقه.', 'Each paper is labelled by its source and by how many questions it really has. Incomplete papers stay as they are; next to them is a completed training edition, where the added questions are written by the platform and every question shows its source.', '每套试卷按来源和实际题数标注。不完整的试卷保持原样，另附补全训练版：补充题为平台自编，每题均标明来源。') + '</p>' + paperChips(bySub) +
      '<div class="grid g3" id="mkP">' + paperKeys(bySub).map(k => paperCard(k, bySub[k])).join('') + '</div>' +
      '<div class="sec-h"><h2>' + ic('chart') + ' ' + T('سجل محاولاتك', 'Your attempts', '历次成绩') + '</h2></div>' +
      '<div class="card">' + (hist.length ? '<table class="tbl"><thead><tr><th>' + T('المادة', 'Subject', '科目') + '</th><th>' + T('النوع', 'Type', '类型') + '</th><th>' + T('التاريخ', 'Date', '日期') + '</th><th>' + T('الدرجة /١٠٠', 'Score /100', '分数') + '</th><th></th></tr></thead><tbody>' +
        hist.map(m => '<tr><td>' + esc(subjName(m.s)) + '</td><td>' + esc(modeName(m)) + '</td><td>' + new Date(m.date).toLocaleDateString(lg() === 'zh' ? 'zh-CN' : lg()) + '</td><td class="num"><b>' + N(Math.round(m.score / m.total * 100)) + '</b> <small class="muted">(' + N(m.score) + '/' + N(m.total) + ')</small></td><td>' + (m.ids ? '<a href="#/report?s=' + m.s + '&id=' + m.date + '">' + T('التقرير', 'Report', '报告') + '</a>' : '') + '</td></tr>').join('') + '</tbody></table>' : '<p class="muted">' + T('لم تقدّم أي اختبار بعد.', 'No attempts yet.', '暂无记录。') + '</p>') + '</div>';
    v.insertAdjacentHTML('beforeend', '<p class="sec-credit">' + MEEP_FOUNDER.svg(22) + esc(MEEP_FOUNDER.say('initiative', lg())) + '</p>');
    v.querySelectorAll('#mkF button').forEach(b => b.onclick = () => { v.querySelectorAll('#mkF button').forEach(x => x.classList.toggle('on', x === b)); v.querySelectorAll('#mkP > .card').forEach(c => { c.hidden = !!b.dataset.pk && c.dataset.pk !== b.dataset.pk; }); });
    const dr = v.querySelector('#mkDrop'); if (dr) dr.onclick = () => { M().rmKey('mock'); vMocks(v); };
    if (window.MEEP_CLOUD) { const r = MEEP_CLOUD.exams(), el = v.querySelector('#axList'); const draw = list => { if (!el.isConnected) return; list = (list || []).filter(x => M().SUBJ[x.s] && Array.isArray(x.qids)); el.innerHTML = list.length ? '<div class="sec-h"><h2>' + ic('award') + ' ' + T('اختبارات من فريق الأكاديمية', 'Exams from the academy team', '学院组卷') + '</h2></div><div class="grid g3">' + list.map(x => '<div class="card"><div class="row" style="justify-content:space-between"><span class="pill trial">' + T('من فريق الأكاديمية', 'Academy team', '学院团队') + '</span><span class="subj-dot" style="background:' + M().SUBJ[x.s].color + '"></span></div><h3 style="margin-top:10px">' + esc(M().L(x.title)) + '</h3><div class="muted num" style="font-size:14px">' + esc(subjName(x.s)) + ' · ' + N(x.qids.length) + T(' سؤالًا · ', ' questions · ', ' 题 · ') + N(x.minutes) + T(' دقيقة', ' min', ' 分钟') + '</div><a class="btn sm" style="margin-top:10px" href="#/mock/' + x.s + '?ax=' + x.id + '&new=1">' + T('ابدأ', 'Start', '开始') + '</a></div>').join('') + '</div>' : ''; }; draw(r.now); r.later.then(draw); }
  }
  /* what a paper is, from the registry (js/bank/exams.js) and from the number of its questions in the bank */
  const paperKeys = bySub => Object.keys(bySub).filter(k => bySub[k] >= 10).sort((x, y) => String((M().EXAMS[y.split('|')[0]] || {}).date || '').localeCompare(String((M().EXAMS[x.split('|')[0]] || {}).date || '')));
  function paperClass(ex, s, n) {
    if (ex.kind === 'book') return ['book', T('من كتاب تدريبي', 'From a workbook', '教材练习')];
    const full = n >= FMT()[s].n;
    if (ex.kind === 'official') return full ? ['off', T('ورقة منشورة مكتملة', 'Published paper, complete', '公布试卷 · 完整')] : ['off2', T('ورقة منشورة غير مكتملة', 'Published paper, incomplete', '公布试卷 · 不完整')];
    if (ex.kind === 'mock') return ['mock', T('نموذج تجريبي منشور', 'Published mock test', '公布模拟卷')];
    return full ? ['rec', T('مسترجع من دورة سابقة', 'Recalled from a past session', '往届回忆卷')] : ['rec2', T('مسترجع غير مكتمل', 'Recalled, incomplete', '回忆卷 · 不完整')];
  }
  function paperChips(bySub) {
    const c = {}; paperKeys(bySub).forEach(k => { const [e, s] = k.split('|'), x = paperClass(M().EXAMS[e] || {}, s, bySub[k]); c[x[0]] = [x[1], ((c[x[0]] || [])[1] || 0) + 1]; });
    return '<div class="chips" id="mkF" role="group" aria-label="' + T('نوع النموذج', 'Kind of paper', '试卷类型') + '"><button type="button" class="chip on" data-pk="">' + T('الكل', 'All', '全部') + ' <span class="num">' + N(paperKeys(bySub).length) + '</span></button>' + Object.keys(c).map(k => '<button type="button" class="chip" data-pk="' + k + '">' + c[k][0] + ' <span class="num">' + N(c[k][1]) + '</span></button>').join('') + '</div>';
  }
  function paperCard(k, n) {
    const [ek, s] = k.split('|'), ex = M().EXAMS[ek] || {}, f = FMT()[s], kl = paperClass(ex, s, n), part = ex.kind !== 'book' && n < f.n, h = '#/mock/' + s + '?exam=' + ek, cp = 'cp-' + ek + '-' + s;
    return '<div class="card" data-pk="' + kl[0] + '"><div class="row" style="justify-content:space-between"><span class="pill ' + (ex.kind === 'official' || ex.kind === 'mock' ? 'off' : 'exam') + '">' + esc(M().L(ex.name)) + '</span><span class="subj-dot" style="background:' + M().SUBJ[s].color + '"></span></div><h3 style="margin-top:10px">' + esc(subjName(s)) + '</h3>' +
      '<div class="muted" style="font-size:14px"><b>' + kl[1] + '</b> · <span class="num">' + (ex.kind === 'book' ? N(n) + T(' سؤالًا', ' questions', ' 题') : N(n) + ' / ' + N(f.n) + T(' سؤالًا', ' questions', ' 题')) + '</span></div><p class="muted" style="font-size:13px">' + esc(M().L(ex.note) || '') + '</p>' +
      '<div class="row" style="gap:6px;flex-wrap:wrap"><a class="btn ghost sm" href="' + h + '&new=1">' + T('محاكاة بالوقت', 'Timed simulation', '计时模考') + '</a><a class="btn ghost sm" href="' + h + '&instant=1&new=1">' + T('تدريب مع الحل الفوري', 'Practice with solutions', '带解析练习') + '</a></div>' +
      (part ? '<div class="cp-b"><p>' + ic('layers') + ' <b>' + T('نسخة تدريبية مكتملة', 'Completed training edition', '补全训练版') + '</b><br><small class="muted">' + T(N(n) + ' من النموذج + ' + N(f.n - n) + ' من إعداد المنصة = ' + N(f.n) + ' سؤالًا في ' + N(f.min) + ' دقيقة', n + ' from the paper + ' + (f.n - n) + ' by the platform = ' + f.n + ' questions in ' + f.min + ' minutes', '原卷 ' + n + ' 题 + 平台补充 ' + (f.n - n) + ' 题 = ' + f.n + ' 题，' + f.min + ' 分钟') + '</small></p><a class="btn sm" href="#/mock/' + s + '?mode=done&x=' + cp + '&new=1">' + T('ابدأ النسخة المكتملة', 'Start the completed edition', '开始补全版') + '</a></div>' : '') + '</div>';
  }
  const doneName = p => { const e = (M().EXAMS[p.exam] || {}).name || {}, S = M().SUBJ[p.s].name; return { ar: 'نسخة تدريبية مكتملة — ' + S.ar + ' · ' + e.ar + ' (' + p.own + ' + ' + p.add + ' من المنصة)', en: 'Completed training edition — ' + S.en + ' · ' + e.en + ' (' + p.own + ' + ' + p.add + ' by the platform)', zh: '补全训练版 — ' + S.zh + ' · ' + e.zh + '（' + p.own + ' + 平台补充 ' + p.add + '）' }; };
  function modeName(m) {
    if (m.title) return M().L(m.title);
    if (m.exam) return M().L((M().EXAMS[m.exam] || {}).name) || m.exam;
    return { full: T('كامل', 'Full', '完整'), short: T('قصير', 'Short', '短卷'), custom: T('مخصّص', 'Custom', '自定义') }[m.mode] || T('كامل', 'Full', '完整');
  }

  /* ---------------------------------------------------------------- custom exam form */
  function customForm(v, s) {
    const S = M().SUBJ[s], f = FMT()[s], pace = f.min / f.n;
    v.innerHTML = crumbs(T('اختبار مخصّص', 'Custom exam', '自定义模考') + ' · ' + esc(subjName(s))) + '<h1>' + ic('gear') + ' ' + T('اختبار مخصّص', 'Custom exam', '自定义模考') + ' — ' + esc(subjName(s)) + '</h1>' +
      '<div class="card"><div class="grid g3"><label>' + T('عدد الأسئلة', 'Questions', '题数') + '<input type="number" id="cN" min="5" max="' + f.n + '" value="20"></label><label>' + T('الوقت (دقيقة)', 'Time (min)', '时间（分钟）') + '<input type="number" id="cT" min="5" max="180" value="' + Math.round(20 * pace) + '"></label>' +
      '<label>' + T('المصدر', 'Source', '来源') + '<select id="cS"><option value="all">' + T('كل الأسئلة', 'All questions', '全部') + '</option><option value="exam">' + T('من الاختبارات والكتب فقط', 'Past exams and books only', '仅真题与教材') + '</option></select></label></div>' +
      '<h3>' + T('الفصول', 'Chapters', '章节') + '</h3><div class="chips">' + S.units.map(u => '<label class="chip on"><input type="checkbox" value="' + u.id + '" checked hidden> ' + esc(M().L(u.title)) + '</label>').join('') + '</div>' +
      '<h3>' + T('الصعوبة', 'Difficulty', '难度') + '</h3><div class="chips">' + [1, 2, 3, 4].map(d => '<label class="chip on"><input type="checkbox" name="cd" value="' + d + '" checked hidden> ' + [, T('سهل', 'Easy', '简单'), T('متوسط', 'Medium', '中等'), T('صعب', 'Hard', '较难'), T('تحدٍّ', 'Challenge', '挑战')][d] + '</label>').join('') + '</div>' +
      '<label class="ob-check"><input type="checkbox" id="cF" checked> ' + T('فضّل الأسئلة التي لم أحلها', 'Prefer questions I have not answered', '优先未做过的题') + '</label>' +
      '<div class="row" style="margin-top:16px;gap:8px"><button class="btn gold" id="cGo">' + ic('play') + ' ' + T('ابدأ الاختبار', 'Start the exam', '开始') + '</button><span class="muted" id="cInfo"></span></div></div>';
    v.insertAdjacentHTML('beforeend', '<p class="sec-credit">' + MEEP_FOUNDER.svg(22) + esc(MEEP_FOUNDER.say('initiative', lg())) + '</p>');
    const $ = q => v.querySelector(q);
    v.querySelectorAll('.chip').forEach(c => c.onclick = e => { e.preventDefault(); const i = c.querySelector('input'); i.checked = !i.checked; c.classList.toggle('on', i.checked); info(); });
    $('#cN').oninput = () => { $('#cT').value = Math.max(5, Math.round(+$('#cN').value * pace)); info(); };
    $('#cS').onchange = info;
    function opts() { return { units: [...v.querySelectorAll('.chips input:not([name="cd"])')].filter(i => i.checked).map(i => i.value), d: [...v.querySelectorAll('input[name="cd"]:checked')].map(i => +i.value), examOnly: $('#cS').value === 'exam', fresh: $('#cF').checked }; }
    function info() { const o = opts(); const n = M().BANK.filter(q => q.s === s && o.units.includes((M().CUR.lessonById[q.l] || {}).u) && o.d.includes(q.d || 2) && (!o.examOnly || (q.src && q.src.k !== 'trial'))).length; $('#cInfo').textContent = N(n) + T(' سؤالًا متاحًا بهذه الاختيارات', ' questions match', ' 题可用'); $('#cGo').disabled = n < 5; }
    $('#cGo').onclick = () => { const o = opts(), n = Math.max(5, Math.min(f.n, +$('#cN').value || 20)); const qs = buildPaper(s, n, o); if (!qs.length) return; M().rmKey('mock'); run(v, s, { mode: 'custom', ids: qs.map(q => q.id), min: Math.max(5, +$('#cT').value || 20) }); };
    info();
  }

  /* ---------------------------------------------------------------- the simulation */
  const seriesName = p => { const S = M().SUBJ[p.s].name, k = p.tk === 's' ? ['العلمية', 'STEM ', '理科'] : p.tk === 'h' ? ['الأدبية', 'Humanities ', '文科'] : ['', '', '']; return { ar: 'نموذج تدريبي ' + p.n + ' — ' + S.ar + (k[0] ? ' ' + k[0] : ''), en: 'Practice paper ' + p.n + ' — ' + k[1] + S.en, zh: k[2] + S.zh + ' 模拟卷 ' + p.n }; };
  function vMock(v, params) {
    const s = (location.hash.split('?')[0].split('/')[2] || '');
    if (!M().SUBJ[s]) return vMocks(v);
    const mode = params.get('mode') || (params.get('exam') ? 'paper' : 'full'), exam = params.get('exam');
    if (mode === 'custom' && !params.get('go')) {
      const sv = saved(); if (sv && sv.cbt && sv.h === location.hash) return run(v, s, null);
      return customForm(v, s);
    }
    if (params.get('new')) { M().rmKey('mock'); try { history.replaceState(null, '', location.pathname + location.search + location.hash.replace(/[?&]new=1/, '')); } catch (e) { } }
    const sv = saved();
    if (sv && sv.cbt && sv.h === location.hash) return run(v, s, null);
    if (mode === 'list') return vMocks(v); // the list lives in the saved exam only
    const f = FMT()[s];
    let qs, min;
    const ax = params.get('ax');
    if (ax && window.MEEP_CLOUD) {
      const x = (MEEP_CLOUD.exams().now || []).find(e => String(e.id) === ax && e.s === s);
      if (!x) { v.innerHTML = '<div class="card empty">' + ic('timer') + '<p>' + T('هذا الاختبار غير متاح الآن.', 'This exam is not available now.', '该考试暂不可用。') + '</p><a class="btn" href="#/mocks">' + T('الاختبارات', 'Mock exams', '模考') + '</a></div>'; return; }
      qs = x.qids.map(id => M().QBY[id]).filter(Boolean);
      if (!qs.length) { v.innerHTML = '<p class="muted">' + M().t('noData') + '</p>'; return; }
      return run(v, s, { mode: 'academy', title: x.title, ids: qs.map(q => q.id), min: x.minutes });
    }
    /* one of the 200 full exams made by the platform: the list of questions is fixed, so a paper is the same for everyone */
    if (mode === 'series' || mode === 'done') {
      const x = params.get('x'); v.innerHTML = '<div class="ld" role="status"><span class="ld-ring" aria-hidden="true"></span></div>'; const h = location.hash;
      fetch(CSCA.M.mocks).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
        if (location.hash !== h || !v.isConnected) return; const cp = mode === 'done', p = (cp ? d.done || [] : d.papers).find(z => z.id === x && z.s === s); if (!p) return vMocks(v);
        const by = {}; M().BANK.forEach(q => { by[q._i] = q; }); const ids = p.q.map(i => by[i] && by[i].id).filter(Boolean); if (ids.length !== p.q.length) throw new Error('paper ' + x);
        run(v, s, { mode, tag: x, title: cp ? doneName(p) : seriesName(p), ids, min: p.min });
      }).catch(e => { console.error(e); v.innerHTML = '<div class="card empty">' + ic('timer') + '<p>' + T('تعذّر فتح النموذج. تحقّق من الاتصال ثم أعد المحاولة.', 'Could not open this paper. Check your connection and try again.', '无法打开试卷，请检查网络后重试。') + '</p><a class="btn" href="#/series?s=' + s + '">' + T('النماذج', 'Papers', '试卷') + '</a></div>'; });
      return;
    }
    if (exam) { qs = M().BANK.filter(q => q.s === s && q.src && q.src.exam === exam).sort((a, b) => (a.src.n || 0) - (b.src.n || 0)); min = Math.max(5, Math.round(f.min * qs.length / f.n)); }
    else if (mode === 'short') { const n = Math.round(f.n / 3); qs = buildPaper(s, n, { fresh: true }); min = Math.round(f.min / 3); }
    else { qs = buildPaper(s, f.n, { fresh: true }); min = f.min; }
    if (!qs.length) { v.innerHTML = '<p class="muted">' + M().t('noData') + '</p>'; return; }
    run(v, s, { mode: exam ? 'paper' : mode, exam, ids: qs.map(q => q.id), min, instant: params.get('instant') === '1' });
  }

  function run(v, s, cfg) {
    let st = saved();
    if (cfg) st = { cbt: 1, h: location.hash, sig: s + '|' + (cfg.exam || ''), s, mode: cfg.mode, title: cfg.title || null, tag: cfg.tag || null, exam: cfg.exam || null, ids: cfg.ids, min: cfg.min, instant: !!cfg.instant, sel: cfg.ids.map(() => null), flags: cfg.ids.map(() => 0), qt: cfg.ids.map(() => 0), visits: cfg.ids.map(() => 0), cur: 0, left: cfg.min * 60000, started: Date.now() };
    else if (st.fresh) delete st.fresh;
    else setTimeout(() => M().toast(T('أكملت اختبارك من حيث توقفت', 'Continuing your unfinished exam', '继续上次的模考')), 300);
    if (cfg && cfg.mode === 'custom') { st.h = '#/mock/' + s + '?mode=custom&go=1'; try { history.replaceState(null, '', location.pathname + location.search + st.h); } catch (e) { } }
    const qs = st.ids.map(id => M().QBY[id]).filter(Boolean);
    if (qs.length !== st.ids.length) { M().rmKey('mock'); v.innerHTML = '<p class="muted">' + M().t('noData') + '</p>'; return; }
    const total = qs.length, instant = st.instant;
    let end = Date.now() + st.left, qStart = Date.now(), finished = false, reviewing = false, warned = { 10: st.left < 10 * 60000, 5: st.left < 5 * 60000, 1: st.left < 60000 };
    const html = document.documentElement;
    html.classList.add('cbt-on');
    function persist() { if (finished) return; spend(); M().rsSet('mock', Object.assign(st, { left: Math.max(0, end - Date.now()) })); }
    function spend() { const now = Date.now(); st.qt[st.cur] = (st.qt[st.cur] || 0) + (now - qStart); qStart = now; }
    function go(i) { spend(); st.cur = Math.max(0, Math.min(total - 1, i)); st.visits[st.cur]++; reviewing = false; draw(); }
    function pal() {
      return '<div class="palette cbt-pal" role="list">' + qs.map((q, i) => { const a = st.sel[i] != null; let c = a ? 'ans' : ''; if (instant && a) c = st.sel[i] === q.a ? 'r-ok' : 'r-no'; return '<button type="button" role="listitem" data-i="' + i + '" class="' + c + (st.flags[i] ? ' flag' : '') + (i === st.cur && !reviewing ? ' cur' : '') + '" aria-label="' + esc(T('السؤال ', 'Question ', '第') + (i + 1) + (a ? T('، مُجاب', ', answered', '，已答') : T('، غير مُجاب', ', unanswered', '，未答')) + (st.flags[i] ? T('، معلَّم', ', flagged', '，已标记') : '')) + '">' + (i + 1) + '</button>'; }).join('') + '</div>' +
        '<div class="cbt-leg"><span><i class="ans"></i>' + T('مُجاب', 'Answered', '已答') + '</span><span><i></i>' + T('غير مُجاب', 'Unanswered', '未答') + '</span><span><i class="flag"></i>' + T('معلَّم للمراجعة', 'Flagged', '标记') + '</span></div>';
    }
    function frame(inner) {
      const answered = st.sel.filter(x => x != null).length;
      return '<div class="cbt"><header class="cbt-top"><div class="cbt-t"><b>' + esc(subjName(s)) + '</b><small>' + esc(modeName(st)) + (instant ? ' · ' + T('تدريب مع الحل الفوري', 'practice with solutions', '带解析练习') : '') + '</small></div>' +
        '<div class="cbt-timer" role="timer" aria-live="off"><span class="i-w">' + ic('timer') + '</span><b id="tm" class="num">' + mmss(end - Date.now()) + '</b></div>' +
        '<div class="cbt-act"><span class="muted num">' + N(answered) + '/' + N(total) + '</span><button type="button" class="btn ghost sm" id="fsBtn" title="' + esc(T('ملء الشاشة', 'Full screen', '全屏')) + '" aria-label="' + esc(T('ملء الشاشة', 'Full screen', '全屏')) + '">' + ic('expand') + '</button><button type="button" class="btn gold sm" id="rvBtn">' + T('مراجعة وتسليم', 'Review & submit', '检查并交卷') + '</button></div></header>' +
        '<div class="cbt-warn" id="cbtWarn" role="alert" hidden></div>' +
        '<div class="cbt-body"><main class="cbt-main" id="mq">' + inner + '</main><aside class="cbt-side card">' + pal() + '</aside></div></div>';
    }
    function draw() {
      v.innerHTML = frame('');
      const q = qs[st.cur], mq = v.querySelector('#mq');
      const card = instant && st.sel[st.cur] != null ? M().questionCard(q, { num: st.cur + 1, review: { sel: st.sel[st.cur] } }) : M().questionCard(q, { num: st.cur + 1, mock: { sel: st.sel[st.cur], onSelect: i => { st.sel[st.cur] = i; persist(); draw(); } } });
      mq.appendChild(card);
      mq.insertAdjacentHTML('beforeend', '<div class="qnav cbt-nav"><button type="button" class="btn ghost" id="pv"' + (st.cur ? '' : ' disabled') + '>' + M().t('prev') + '</button><button type="button" class="btn ghost' + (st.flags[st.cur] ? ' on' : '') + '" id="fl" aria-pressed="' + !!st.flags[st.cur] + '">' + ic('flag') + ' ' + (st.flags[st.cur] ? T('إلغاء التعليم', 'Unflag', '取消标记') : T('علّم للمراجعة', 'Flag for review', '标记')) + '</button>' + (st.sel[st.cur] != null && !instant ? '<button type="button" class="btn ghost" id="clr">' + T('امسح الإجابة', 'Clear answer', '清除') + '</button>' : '') + '<button type="button" class="btn" id="nx">' + (st.cur < total - 1 ? M().t('next') : T('مراجعة وتسليم', 'Review & submit', '检查并交卷')) + '</button></div>');
      bind();
      const pc = v.querySelector('.cbt-pal .cur'); if (pc && pc.parentNode.scrollWidth > pc.parentNode.clientWidth) pc.parentNode.scrollLeft = pc.offsetLeft - pc.parentNode.clientWidth / 2;
      tick(); persist();
    }
    function bind() {
      const $ = x => v.querySelector(x);
      v.querySelectorAll('.cbt-pal button').forEach(b => b.onclick = () => go(+b.dataset.i));
      if ($('#pv')) $('#pv').onclick = () => go(st.cur - 1);
      if ($('#nx')) $('#nx').onclick = () => st.cur < total - 1 ? go(st.cur + 1) : review();
      if ($('#fl')) $('#fl').onclick = () => { st.flags[st.cur] = st.flags[st.cur] ? 0 : 1; persist(); draw(); };
      if ($('#clr')) $('#clr').onclick = () => { st.sel[st.cur] = null; persist(); draw(); };
      $('#rvBtn').onclick = review;
      $('#fsBtn').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) { } };
    }
    function review() {
      spend(); reviewing = true;
      const un = st.sel.map((x, i) => x == null ? i : -1).filter(i => i >= 0), fl = st.flags.map((x, i) => x ? i : -1).filter(i => i >= 0);
      v.innerHTML = frame('<div class="card cbt-review"><h2>' + T('راجع قبل التسليم', 'Review before submitting', '交卷前检查') + '</h2>' +
        '<div class="dg dg-3" style="margin:12px 0"><div class="kpi2 card"><span class="k-l">' + T('مُجاب', 'Answered', '已答') + '</span><b class="k-v num">' + N(total - un.length) + '</b></div><div class="kpi2 card' + (un.length ? ' hot' : '') + '"><span class="k-l">' + T('غير مُجاب', 'Unanswered', '未答') + '</span><b class="k-v num">' + N(un.length) + '</b></div><div class="kpi2 card"><span class="k-l">' + T('معلَّم', 'Flagged', '标记') + '</span><b class="k-v num">' + N(fl.length) + '</b></div></div>' +
        (un.length ? '<p><b>' + T('أسئلة لم تجب عنها: ', 'Unanswered: ', '未答：') + '</b>' + un.map(i => '<button type="button" class="chip" data-i="' + i + '">' + (i + 1) + '</button>').join(' ') + '</p>' : '') +
        (fl.length ? '<p><b>' + T('أسئلة علّمتها: ', 'Flagged: ', '已标记：') + '</b>' + fl.map(i => '<button type="button" class="chip" data-i="' + i + '">' + (i + 1) + '</button>').join(' ') + '</p>' : '') +
        '<p class="muted">' + T('لا يُخصم شيء على الإجابة الخاطئة في هذه المحاكاة، لذلك أجب عن كل الأسئلة.', 'Wrong answers lose nothing in this simulation, so answer every question.', '本模拟答错不扣分，建议全部作答。') + '</p>' +
        '<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost" id="back">' + T('عُد إلى الأسئلة', 'Back to the questions', '返回答题') + '</button><button type="button" class="btn gold" id="sub">' + T('سلّم الاختبار الآن', 'Submit the exam now', '立即交卷') + '</button></div></div>');
      v.querySelectorAll('.cbt-review [data-i], .cbt-pal button').forEach(b => b.onclick = () => go(+b.dataset.i));
      v.querySelector('#back').onclick = () => go(st.cur);
      v.querySelector('#sub').onclick = () => finish(false);
      v.querySelector('#rvBtn').onclick = review;
      v.querySelector('#fsBtn').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) { } };
      tick(); persist();
    }
    function warn(min) {
      const w = v.querySelector('#cbtWarn'); if (!w) return;
      w.hidden = false; w.textContent = min === 1 ? T('بقيت دقيقة واحدة! سيُسلَّم الاختبار تلقائيًا عند انتهاء الوقت.', 'One minute left! The exam submits automatically when time runs out.', '只剩1分钟！时间到将自动交卷。') : T('بقيت ' + N(min) + ' دقائق.', min + ' minutes left.', '还剩 ' + min + ' 分钟。');
      clearTimeout(w._t); w._t = setTimeout(() => { w.hidden = true; }, 8000);
    }
    function tick() {
      const el = v.querySelector('#tm'); const left = end - Date.now();
      if (el) { el.textContent = mmss(left); el.parentNode.classList.toggle('low', left < 5 * 60000); }
      [10, 5, 1].forEach(m => { if (!warned[m] && left <= m * 60000 && st.min > m) { warned[m] = true; warn(m); } });
      if (Math.floor(left / 1000) % 5 === 0) persist();
      if (left <= 0 && !finished) finish(true);
    }
    const iv = setInterval(tick, 1000);
    const onHide = () => persist();
    window.addEventListener('pagehide', onHide); document.addEventListener('visibilitychange', onHide);
    const keys = e => { if (finished || reviewing || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName)) return; const k = e.key; if (/^[1-8]$/.test(k) || /^[a-hA-H]$/.test(k)) { const i = /\d/.test(k) ? +k - 1 : 'abcdefgh'.indexOf(k.toLowerCase()); if (qs[st.cur].o[i] != null && !(instant && st.sel[st.cur] != null)) { st.sel[st.cur] = i; persist(); draw(); } } else if (k === 'ArrowLeft') go(st.cur + (lg() === 'ar' ? 1 : -1)); else if (k === 'ArrowRight') go(st.cur + (lg() === 'ar' ? -1 : 1)); };
    document.addEventListener('keydown', keys);
    const stop = () => { clearInterval(iv); window.removeEventListener('pagehide', onHide); document.removeEventListener('visibilitychange', onHide); document.removeEventListener('keydown', keys); html.classList.remove('cbt-on'); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); };
    M().setCleanup(() => { persist(); stop(); });
    function finish(auto) {
      if (finished) return; spend(); finished = true; stop(); M().rmKey('mock');
      let score = 0; qs.forEach((q, i) => { if (st.sel[i] != null) { const ok = st.sel[i] === q.a; if (ok) score++; M().record(q, ok, { sel: st.sel[i], mock: true, ms: st.qt[i] }); } else E().onSkip(q); });
      const used = st.min * 60000 - Math.max(0, end - Date.now());
      const d = M().data(), id = Date.now();
      d.mocks.push({ s, exam: st.exam, mode: st.mode, tag: st.tag || undefined, title: st.title || undefined, score, total, date: id, dur: used, lim: st.min * 60000, ids: st.ids, sel: st.sel.map(x => x == null ? '-' : x).join(''), qt: st.qt.map(x => Math.round(x / 1000)), auto: auto ? 1 : 0 });
      // keep the details of the last 12 attempts only, so the student's record stays small
      const det = d.mocks.filter(m => m.ids); if (det.length > 12) det.slice(0, det.length - 12).forEach(m => { delete m.ids; delete m.sel; delete m.qt; });
      d.xp += 50; M().save(); E().checkBadges();
      if (d.plan && d.plan.v === 2 && window.MEEP_PLAN) { try { MEEP_PLAN.adjust(); } catch (e) { } }
      if (auto) M().toast(T('انتهى الوقت وسُلّم الاختبار تلقائيًا', 'Time is up — the exam was submitted', '时间到，已自动交卷'));
      location.hash = '#/report?s=' + s + '&id=' + id;
    }
    if (st.visits && !st.visits[st.cur]) st.visits[st.cur] = 1;
    draw();
  }

  /* ---------------------------------------------------------------- results report */
  function radar(axes, cur, prev) {
    const n = axes.length; if (n < 3) return '';
    const W = 340, H = 300, cx = W / 2, cy = 150, R = 105;
    const pt = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * r, cy + Math.sin(a) * R * r]; };
    const poly = arr => arr.map((v2, i) => pt(i, v2 == null ? 0 : v2).map(x => x.toFixed(1)).join(',')).join(' ');
    let g = '';
    [0.25, 0.5, 0.75, 1].forEach(r => { g += '<polygon points="' + axes.map((_, i) => pt(i, r).join(',')).join(' ') + '" fill="none" stroke="currentColor" stroke-opacity="' + (r === 1 ? .25 : .1) + '"/>'; });
    axes.forEach((a, i) => { const [x, y] = pt(i, 1); g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="currentColor" stroke-opacity=".12"/>'; const [lx, ly] = pt(i, 1.2); g += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" font-size="10.5" text-anchor="middle" dominant-baseline="middle" fill="currentColor" fill-opacity=".75">' + esc(a.length > 18 ? a.slice(0, 17) + '…' : a) + '</text>'; });
    if (prev) g += '<polygon points="' + poly(prev) + '" fill="none" stroke="var(--viz-2)" stroke-width="2" stroke-dasharray="5 4"/>';
    g += '<polygon points="' + poly(cur) + '" fill="var(--viz-1)" fill-opacity=".16" stroke="var(--viz-1)" stroke-width="2"/>';
    cur.forEach((v2, i) => { if (v2 == null) return; const [x, y] = pt(i, v2); g += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4" fill="var(--viz-1)" stroke="var(--card)" stroke-width="2"><title>' + esc(axes[i]) + ': ' + Math.round(v2 * 100) + '%</title></circle>'; });
    return '<svg class="viz radar" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(T('دقة إجاباتك في كل فصل', 'Your accuracy in each chapter', '各章节正确率')) + '">' + g + '</svg>' +
      '<div class="legend"><span><i style="background:var(--viz-1)"></i>' + T('هذه المحاولة', 'This attempt', '本次') + '</span>' + (prev ? '<span><i style="background:var(--viz-2)"></i>' + T('المحاولة السابقة', 'Previous attempt', '上次') + '</span>' : '') + '</div>';
  }
  function vReport(v, params) {
    const d = M().data(), id = +params.get('id'), m = (d.mocks || []).find(x => x.date === id);
    if (!m || !m.ids) { v.innerHTML = crumbs(T('التقرير', 'Report', '报告')) + '<div class="card empty">' + ic('chart') + '<p>' + T('لا تتوفر تفاصيل هذه المحاولة.', 'No details for this attempt.', '无此次详情。') + '</p><a class="btn" href="#/mocks">' + T('الاختبارات', 'Mock exams', '模考') + '</a></div>'; return; }
    const s = m.s, S = M().SUBJ[s], qs = m.ids.map(x => M().QBY[x]);
    if (qs.some(q => !q)) { v.innerHTML = '<div class="ld"><span class="ld-ring"></span></div>'; return; }
    const sel = m.sel.split('').map(c => c === '-' ? null : +c), qt = m.qt || [];
    const right = qs.filter((q, i) => sel[i] === q.a).length, blank = sel.filter(x => x == null).length, wrong = qs.length - right - blank;
    const score100 = Math.round(right / qs.length * 100), acc = right / Math.max(1, qs.length - blank);
    const used = m.dur, left = Math.max(0, (m.lim || used) - used), answered = qs.length - blank;
    const avg = qt.length ? qt.reduce((a, x) => a + x, 0) / qt.length : used / 1000 / qs.length;
    const pace = (FMT()[s].min * 60) / FMT()[s].n;
    // per chapter (unit) and per topic (lesson)
    const byU = {}, byL = {};
    qs.forEach((q, i) => { const l = M().CUR.lessonById[q.l]; const u = l.u, ok = sel[i] === q.a; (byU[u] = byU[u] || { r: 0, n: 0 }).n++; if (ok) byU[u].r++; const b = byL[q.l] = byL[q.l] || { r: 0, n: 0, lost: 0, ids: [] }; b.n++; if (ok) b.r++; else { b.lost++; b.ids.push(q.id); } });
    const units = S.units.filter(u => byU[u.id]);
    const prevM = (d.mocks || []).filter(x => x.s === s && x.ids && x.date < m.date).slice(-1)[0];
    let prevU = null;
    if (prevM && prevM.ids.every(x => M().QBY[x])) { const ps = prevM.sel.split('').map(c => c === '-' ? null : +c), pu = {}; prevM.ids.forEach((x, i) => { const q = M().QBY[x], u = M().CUR.lessonById[q.l].u; (pu[u] = pu[u] || { r: 0, n: 0 }).n++; if (ps[i] === q.a) pu[u].r++; }); prevU = units.map(u => pu[u.id] ? pu[u.id].r / pu[u.id].n : null); }
    const history = (d.mocks || []).filter(x => x.s === s).slice(-8);
    const slow = qs.map((q, i) => ({ q, i, t: qt[i] || 0 })).filter(x => x.t > pace * 1.5).sort((a, b) => b.t - a.t).slice(0, 5);
    const lost = Object.keys(byL).map(l => ({ l, ...byL[l] })).filter(x => x.lost).sort((a, b) => b.lost - a.lost || a.r / a.n - b.r / b.n);
    const r = E().readiness(s);
    const wrongIds = qs.filter((q, i) => sel[i] !== q.a).map(q => q.id);
    const recs = [];
    if (blank > 2) recs.push(T('تركت ' + N(blank) + ' أسئلة بلا إجابة. لا يُخصم على الخطأ في هذه المحاكاة، فأجب عن كل الأسئلة ولو بتقدير.', 'You left ' + blank + ' questions blank. Wrong answers lose nothing here, so answer everything.', '有 ' + blank + ' 题未答，建议全部作答。'));
    if (avg > pace * 1.15) recs.push(T('متوسط وقتك ' + N(Math.round(avg)) + ' ثانية للسؤال، وإيقاع الاختبار ' + N(Math.round(pace)) + ' ثانية. تدرّب على اختبارات قصيرة بالوقت.', 'Your average was ' + Math.round(avg) + ' s per question; the exam pace is ' + Math.round(pace) + ' s. Practise short timed exams.', '平均每题 ' + Math.round(avg) + ' 秒，考试节奏 ' + Math.round(pace) + ' 秒。'));
    lost.slice(0, 3).forEach(x => recs.push(T('راجع «' + M().L(M().CUR.lessonById[x.l].title) + '»: خسرت فيه ' + N(x.lost) + ' من ' + N(x.n) + '.', 'Review “' + M().L(M().CUR.lessonById[x.l].title) + '”: you lost ' + x.lost + ' of ' + x.n + '.', '复习「' + M().L(M().CUR.lessonById[x.l].title) + '」：失分 ' + x.lost + '/' + x.n + '。')));
    if (!recs.length) recs.push(T('أداء ممتاز. حافظ عليه باختبار كامل كل أسبوع ومراجعة دفتر الأخطاء.', 'Excellent. Keep it up with a weekly full exam and notebook review.', '表现优秀，保持每周一次完整模考。'));
    const kpi = U().kpi, CT = window.MEEP_CATS || [], cz = {}; let lostT = 0; qs.forEach((q, i) => { if (sel[i] !== q.a) { lostT += qt[i] || 0; if (sel[i] != null) { const k = E().cause(q, sel[i], (qt[i] || 0) * 1000) || 'concept'; cz[k] = (cz[k] || 0) + 1; } } }); const czL = Object.keys(cz).sort((a, b) => cz[b] - cz[a]);
    v.innerHTML = '<div class="report">' + crumbs(T('تقرير النتيجة', 'Score report', '成绩报告')) +
      '<div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px"><h1 style="margin:0">' + ic('chart') + ' ' + T('تقرير النتيجة', 'Score report', '成绩报告') + ' — ' + esc(subjName(s)) + '</h1><div class="row no-print" style="gap:8px"><button type="button" class="btn ghost sm" onclick="window.print()">' + ic('print') + ' ' + T('تصدير PDF', 'Export PDF', '导出 PDF') + '</button><a class="btn ghost sm" href="#/mocks">' + T('الاختبارات', 'Mock exams', '模考') + '</a></div></div>' +
      '<p class="muted">' + esc(modeName(m)) + ' · ' + new Date(m.date).toLocaleString(lg() === 'zh' ? 'zh-CN' : lg()) + (m.auto ? ' · ' + T('سُلّم تلقائيًا عند انتهاء الوقت', 'auto-submitted at time-out', '时间到自动交卷') : '') + '</p>' +
      '<section class="dh rep-h"><div><span class="dh-hi">' + T('درجتك', 'Your score', '你的分数') + '</span><div class="rep-score num">' + N(score100) + '<small>/' + N(100) + '</small></div><p>' + N(right) + T(' صحيحة من ', ' correct of ', ' 题正确，共 ') + N(qs.length) + '</p></div>' +
      '<div class="dh-side">' + (r.n >= 20 ? U().gauge(r.r, T('جاهزية تقديرية', 'est. readiness', '预估准备度'), '±' + N(r.margin) + ' · ' + T('تقديرية وغير رسمية', 'estimated, unofficial', '估算，非官方')) : U().gauge(null, T('جاهزية تقديرية', 'est. readiness', '预估准备度'), T('تظهر بعد ٢٠ إجابة', 'after 20 answers', '20题后显示'))) + '</div></section>' +
      '<div class="dg dg-kpi">' + kpi('check', T('صحيحة', 'Correct', '正确'), N(right), pct(right / qs.length)) + kpi('x', T('خاطئة', 'Wrong', '错误'), N(wrong), pct(wrong / qs.length)) + kpi('help', T('بلا إجابة', 'Blank', '未答'), N(blank), pct(blank / qs.length), blank ? 'hot' : '') +
      kpi('target', T('الدقة', 'Accuracy', '正确率'), answered ? pct(acc) : '—', T('من الأسئلة المُجابة', 'of answered', '已答中')) + kpi('clock', T('الوقت', 'Time', '时间'), mmss(used), T('المتبقي ', 'left ', '剩余 ') + mmss(left) + ' · ' + T('متوسط ', 'avg ', '平均 ') + N(Math.round(avg)) + T(' ث', ' s', ' 秒')) + '</div>' +
      '<div class="dg dg-2"><section class="card viz-root"><h2 class="h3">' + ic('chart') + ' ' + T('أداؤك في كل فصل', 'By chapter', '各章节') + '</h2>' + radar(units.map(u => M().L(u.title)), units.map(u => byU[u.id].r / byU[u.id].n), prevU) +
      '<table class="tbl" style="margin-top:10px"><thead><tr><th>' + T('الفصل', 'Chapter', '章节') + '</th><th>' + T('صحيحة', 'Correct', '正确') + '</th><th>%</th>' + (prevU ? '<th>' + T('السابقة', 'Previous', '上次') + '</th>' : '') + '</tr></thead><tbody>' + units.map((u, i) => '<tr><td>' + esc(M().L(u.title)) + '</td><td class="num">' + N(byU[u.id].r) + '/' + N(byU[u.id].n) + '</td><td class="num">' + pct(byU[u.id].r / byU[u.id].n) + '</td>' + (prevU ? '<td class="num">' + (prevU[i] == null ? '—' : pct(prevU[i])) + '</td>' : '') + '</tr>').join('') + '</tbody></table></section>' +
      '<section class="card"><h2 class="h3">' + ic('alert') + ' ' + T('المواضيع التي أضاعت أكثر الدرجات', 'Topics that cost the most marks', '失分最多的主题') + '</h2>' + (lost.length ? '<div class="tl2">' + lost.slice(0, 6).map(x => { const l = M().CUR.lessonById[x.l]; return '<a href="#/lesson/' + l.id + '"><span><b>' + esc(M().L(l.title)) + '</b><small>' + T('خسرت ', 'lost ', '失 ') + N(x.lost) + T(' من ', ' of ', '/') + N(x.n) + ' · ' + T('افتح الدرس', 'open the lesson', '打开课程') + '</small></span><b class="num" style="color:var(--bad)">−' + N(Math.round(x.lost / qs.length * 100)) + '</b></a>'; }).join('') + '</div>' : '<p class="muted">' + T('لم تخسر درجات في أي موضوع.', 'No marks lost.', '没有失分。') + '</p>') +
      '<h2 class="h3" style="margin-top:16px">' + ic('clock') + ' ' + T('أبطأ الأسئلة', 'Slowest questions', '最慢的题目') + '</h2>' + (slow.length ? '<div class="tl2">' + slow.map(x => '<a href="#/q/' + x.q.id + '"><span><b>' + T('السؤال ', 'Question ', '第') + N(x.i + 1) + '</b><small>' + esc(M().L(M().CUR.lessonById[x.q.l].title)) + '</small></span><b class="num">' + N(x.t) + T(' ث', ' s', ' 秒') + '</b></a>').join('') + '</div>' : '<p class="muted">' + T('لا أسئلة أخذت أكثر من ١٫٥ ضعف إيقاع الاختبار.', 'No question took more than 1.5× the exam pace.', '没有超过1.5倍节奏的题。') + '</p>') + '</section></div>' +
      '<div class="dg dg-2"><section class="card"><h2 class="h3">' + ic('target') + ' ' + T('الأسباب المحتملة لأخطائك', 'Likely causes of your mistakes', '错误的可能原因') + '</h2>' + (czL.length ? '<div class="tl2">' + czL.map(k => '<a href="#/remedy?c=' + k + '"><span><b>' + esc(M().L((CT.find(c => c[0] === k) || [0, k])[1])) + '</b><small>' + T('افتح التدريب العلاجي', 'open remedial practice', '打开针对训练') + '</small></span><b class="num">' + N(cz[k]) + '</b></a>').join('') + '</div>' : '<p class="muted">' + T('لا أخطاء في الأسئلة التي أجبت عنها.', 'No mistakes among the questions you answered.', '已答题目没有错误。') + '</p>') + '</section>' +
      '<section class="card"><h2 class="h3">' + ic('clock') + ' ' + T('الوقت الضائع والأسئلة المتروكة', 'Lost time and skipped questions', '浪费的时间与未答题') + '</h2><p>' + T('قضيت ', 'You spent ', '你在失分的题上用了 ') + '<b class="num">' + mmss(lostT * 1000) + '</b>' + T(' على أسئلة لم تكسب درجتها، من أصل ', ' on questions that earned no mark, out of ', '，总用时 ') + '<b class="num">' + mmss(used) + '</b>.</p>' + (blank ? '<p>' + T('أسئلة تركتها: ', 'Skipped: ', '未作答：') + sel.map((x, i) => x == null ? '<a class="chip" href="#/q/' + qs[i].id + '">' + N(i + 1) + '</a>' : '').join(' ') + '</p><p class="muted">' + T('حُفظت في تبويب «تجاوزتها» في دفتر الأخطاء.', 'Saved under “Skipped” in your notebook.', '已存入错题本“跳过的题”。') + '</p>' : '<p class="muted">' + T('أجبت عن كل الأسئلة.', 'You answered every question.', '你回答了所有题目。') + '</p>') + '<a class="btn ghost sm no-print" href="#/plan?new=1">' + ic('calendar') + ' ' + T('أنشئ خطة شخصية من هذه النتيجة', 'Make a personal plan from this result', '据此生成个人计划') + '</a></section></div>' +
      '<div class="dg dg-2"><section class="card"><h2 class="h3">' + ic('spark') + ' ' + T('توصيات', 'Recommendations', '建议') + '</h2><ul class="rep-recs">' + recs.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
      '<div class="row no-print" style="gap:8px;flex-wrap:wrap;margin-top:10px">' + (wrongIds.length ? '<button type="button" class="btn" id="retrain">' + ic('refresh') + ' ' + T('أعد التدريب على أخطائك', 'Retrain on your mistakes', '重练错题') + ' (' + N(wrongIds.length) + ')</button>' : '') + (lost[0] ? '<a class="btn ghost" href="#/adaptive?l=' + lost[0].l + '">' + ic('bolt') + ' ' + T('تدريب ذكي على أضعف موضوع', 'Smart practice on the weakest topic', '练习最弱主题') + '</a>' : '') + '</div></section>' +
      '<section class="card viz-root"><h2 class="h3">' + ic('trend') + ' ' + T('مقارنة بمحاولاتك السابقة', 'Compared with your previous attempts', '与以往对比') + '</h2>' + histChart(history, m.date) + '</section></div>' +
      '<h2 class="dsec">' + T('مراجعة الأسئلة', 'Question review', '逐题回顾') + '</h2><div class="chips no-print" id="rvF"><button type="button" class="chip on" data-f="all">' + T('الكل', 'All', '全部') + '</button><button type="button" class="chip" data-f="wrong">' + T('الخاطئة والفارغة', 'Wrong & blank', '错题与未答') + '</button><button type="button" class="chip" data-f="right">' + T('الصحيحة', 'Correct', '正确') + '</button></div><div id="rvList" style="margin-top:12px"></div></div>';
    const list = v.querySelector('#rvList');
    function drawList(f) {
      list.innerHTML = '';
      qs.forEach((q, i) => { const ok = sel[i] === q.a; if (f === 'wrong' && ok) return; if (f === 'right' && !ok) return; const c = M().questionCard(q, { num: i + 1, review: { sel: sel[i] } }); c.style.marginBottom = '12px'; if (qt[i]) c.querySelector('.qhead').insertAdjacentHTML('beforeend', '<span class="pill num">' + ic('clock') + ' ' + N(qt[i]) + T(' ث', ' s', ' 秒') + '</span>'); list.appendChild(c); });
    }
    v.querySelectorAll('#rvF .chip').forEach(b => b.onclick = () => { v.querySelectorAll('#rvF .chip').forEach(x => x.classList.toggle('on', x === b)); drawList(b.dataset.f); });
    drawList('all');
    const rt = v.querySelector('#retrain'); if (rt) rt.onclick = () => { M().setSession(wrongIds); location.hash = '#/practice?ids=1&n=' + wrongIds.length + '&srs=1'; };
  }
  const pct = x => N(Math.round((x || 0) * 100)) + '%';
  function histChart(h, curId) {
    if (h.length < 2) return '<p class="muted">' + T('ستظهر المقارنة بعد محاولتين على الأقل في هذه المادة.', 'The comparison appears after at least two attempts in this subject.', '本科至少两次后显示对比。') + '</p>';
    const W = 340, H = 170, pl = 30, pr = 10, pt = 12, pb = 26, n = h.length;
    const x = i => pl + (n === 1 ? 0 : i * (W - pl - pr) / (n - 1)), y = v2 => pt + (1 - v2) * (H - pt - pb);
    let g = [0, .5, 1].map(t => '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(t) + '" y2="' + y(t) + '" stroke="currentColor" stroke-opacity=".1"/><text x="' + (pl - 5) + '" y="' + (y(t) + 3) + '" font-size="10" text-anchor="end" fill="currentColor" fill-opacity=".55">' + t * 100 + '</text>').join('');
    g += '<path d="' + h.map((m, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(m.score / m.total).toFixed(1)).join('') + '" fill="none" stroke="var(--viz-1)" stroke-width="2"/>';
    g += h.map((m, i) => '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(m.score / m.total).toFixed(1) + '" r="' + (m.date === curId ? 5.5 : 4) + '" fill="' + (m.date === curId ? 'var(--viz-2)' : 'var(--viz-1)') + '" stroke="var(--card)" stroke-width="2"><title>' + new Date(m.date).toLocaleDateString() + ': ' + Math.round(m.score / m.total * 100) + '/100</title></circle>').join('');
    g += '<text x="' + x(n - 1) + '" y="' + (H - 8) + '" font-size="10" text-anchor="end" fill="currentColor" fill-opacity=".6">' + T('الأحدث', 'latest', '最新') + '</text>';
    return '<svg class="viz" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(T('درجاتك في آخر المحاولات من ١٠٠', 'Your scores out of 100 in recent attempts', '近期分数')) + '" direction="ltr">' + g + '</svg>' +
      '<table class="tbl"><tbody><tr>' + h.map(m => '<td class="num' + (m.date === curId ? ' on' : '') + '">' + N(Math.round(m.score / m.total * 100)) + '</td>').join('') + '</tr></tbody></table>';
  }

  /* a timed exam from a given list of questions (concept test, mistakes, speed test…) */
  window.MEEP_CBT = { buildPaper, seriesName, list(s, ids, min, title, mode, tag) {
    const h = '#/mock/' + s + '?mode=list&k=' + Date.now().toString(36);
    M().rsSet('mock', { cbt: 1, h, sig: s + '|', s, mode: mode || 'list', tag: tag || null, title: title || null, exam: null, ids, min, instant: false, sel: ids.map(() => null), flags: ids.map(() => 0), qt: ids.map(() => 0), visits: ids.map(() => 0), cur: 0, left: min * 60000, started: Date.now(), fresh: 1 });
    location.hash = h;
  } };
  window.MEEP_VIEWS = Object.assign(window.MEEP_VIEWS || {}, { mocks: vMocks, mock: vMock, report: vReport });
})();
