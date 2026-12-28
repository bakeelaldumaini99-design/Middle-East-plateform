/* CSCA Academy — learning engine (runs fully on the device, no paid service).
   - mastery of every lesson from the student's own answers (difficulty-weighted, recent answers count more)
   - five levels: Foundation · Beginner · Intermediate · Advanced · Exam Ready
   - estimated readiness per subject, always shown as an estimate with its margin and sample size
   - mistake notebook with spaced review after 1, 3, 7, 14 and 30 days; saved questions; personal notes
   - adaptive choice of the next question, with the reason shown to the student
   - daily goals, streak, mastery badges, weekly challenge, weekly report
   Data lives in the student's record (MEEP.data()) and syncs with it. */
(function () {
  'use strict';
  const M = () => window.MEEP;
  const D = () => M().data();
  const DAY = 86400000;
  const SRS = [1, 3, 7, 14, 30];                       // days
  const EXPECT_MS = { math: 75000, physics: 75000, chemistry: 75000, chinese: 67500 }; // official pace: 60 min / 48, 90 min / 80
  const LEVELS = ['found', 'beg', 'int', 'adv', 'ready'];
  const LV_NAME = {
    none: { ar: 'غير مُقيَّم بعد', en: 'Not rated yet', zh: '尚未评估' },
    found: { ar: 'تأسيسي', en: 'Foundation', zh: '基础' },
    beg: { ar: 'مبتدئ', en: 'Beginner', zh: '入门' },
    int: { ar: 'متوسط', en: 'Intermediate', zh: '中级' },
    adv: { ar: 'متقدم', en: 'Advanced', zh: '高级' },
    ready: { ar: 'جاهز للاختبار', en: 'Exam Ready', zh: '备考就绪' }
  };
  const lang = () => (M().prefs().lang || 'ar');
  const T = (ar, en, zh) => { const l = lang(); return l === 'ar' ? ar : l === 'zh' ? zh : en; };
  const now = () => Date.now();

  function ensure() {
    const d = D(); if (!d) return null;
    ['nb', 'sv', 'notes', 'lsv', 'qt', 'vocab', 'badges', 'wk', 'place', 'lo', 'award', 'lab'].forEach(k => { if (!d[k] || typeof d[k] !== 'object') d[k] = {}; });
    if (!d.goal) d.goal = { q: 20, min: 30, words: 10, t: 0 };
    return d;
  }

  /* ------------------------------------------------------------ question index */
  // lesson → [[id, difficulty, fromExam]] ; from the index file, or from loaded chapters
  function lessonItems(lid) {
    const I = M().idx && M().idx();
    if (I && I[lid]) return I[lid];
    return M().BANK.filter(q => q.l === lid).map(q => [q.id, q.d || 2, q.src && q.src.k !== 'trial' ? 1 : 0]);
  }
  const lessonOf = {}; // id → lesson (filled lazily from the index)
  function lessonOfId(id) {
    const q = M().QBY[id]; if (q) return q.l;
    if (lessonOf[id]) return lessonOf[id];
    const I = M().idx && M().idx(); if (!I) { const m = /^T-(.+)-\d+$/.exec(id); return m ? m[1] : null; }
    if (!lessonOf.__done) { Object.keys(I).forEach(l => I[l].forEach(x => { lessonOf[x[0]] = l; })); lessonOf.__done = 1; }
    return lessonOf[id] || null;
  }
  const diffOf = id => { const q = M().QBY[id]; if (q) return q.d || 2; const l = lessonOfId(id); const it = l && lessonItems(l).find(x => x[0] === id); return it ? it[1] : 2; };

  /* ------------------------------------------------------------ mastery */
  function mastery(lid) {
    const d = ensure(); const items = lessonItems(lid);
    let s = 0, w = 0, n = 0, hard = 0, slow = 0, timed = 0;
    const subj = (M().CUR.lessonById[lid] || {}).s;
    items.forEach(([id, df]) => {
      const r = d.ans[id]; if (!r) return;
      n++;
      const age = Math.max(0, (now() - (r[1] || now())) / DAY);
      const wt = (0.5 + 0.5 * (df || 2)) * Math.pow(0.5, age / 45); // difficulty 1 → 1, 2 → 1.5, 3 → 2 ; half-life 45 days
      s += wt * r[0]; w += wt;
      if (r[0] && df >= 3) hard++;
      const qt = d.qt[id]; if (qt) { timed++; if (qt[0] > 1.6 * (EXPECT_MS[subj] || 75000)) slow++; }
    });
    const k = 3, prior = 0.25;                         // three answers' worth of "guessing level" before evidence
    let m = (s + prior * k) / (w + k);
    if (timed >= 4 && slow / timed > 0.5) m -= 0.04;    // correct but much slower than exam pace
    m = Math.max(0, Math.min(1, m));
    let lv = 'none';
    if (n >= 3) lv = m < 0.4 ? 'found' : m < 0.55 ? 'beg' : m < 0.7 ? 'int' : m < 0.85 ? 'adv' : (n >= 8 && hard >= 1 ? 'ready' : 'adv');
    else if (d.place && subj && d.place[subj] && d.place[subj].lv && n === 0) lv = 'none';
    return { m, n, w, lv, items: items.length, raw: w ? s / w : null };
  }
  function levelName(k) { return (LV_NAME[k] || LV_NAME.none)[lang()] || LV_NAME[k].en; }
  function levelIndex(k) { return LEVELS.indexOf(k); }

  /* weights: how often a lesson appeared in past papers in our bank (+1 so new topics still count) */
  function weightOf(lid) { const x = ((M().DATA.n || {}).lesson || {})[lid]; return 1 + (x ? x.e : 0); }
  function lessonsOf(s) { const S = M().SUBJ[s]; return S ? S.units.flatMap(u => u.lessons) : []; }

  /* estimated readiness of a subject: weighted mastery over all its lessons, unseen lessons at guessing level (25%) */
  function readiness(s) {
    let sw = 0, sm = 0, n = 0, seen = 0; const ls = lessonsOf(s);
    ls.forEach(l => { const x = mastery(l.id), w = weightOf(l.id); sw += w; sm += w * x.m; n += x.n; if (x.n) seen++; });
    const r = sw ? sm / sw : 0.25;
    const mocks = (D().mocks || []).filter(x => x.s === s && now() - x.date < 45 * DAY && x.total >= 20);
    let est = r;
    if (mocks.length) { const last = mocks[mocks.length - 1]; est = 0.6 * r + 0.4 * (last.score / last.total); }
    const margin = Math.max(4, Math.min(30, Math.round(55 / Math.sqrt(n + 1))));
    return { r: est, score: Math.round(est * 100), margin, n, cov: ls.length ? seen / ls.length : 0, lessons: ls.length, seen, mocks: mocks.length };
  }
  function subjectLevel(s) {
    const r = readiness(s); if (r.n < 8) return 'none';
    return r.r < 0.4 ? 'found' : r.r < 0.55 ? 'beg' : r.r < 0.7 ? 'int' : r.r < 0.85 ? 'adv' : 'ready';
  }

  /* ------------------------------------------------------------ the likely reason of a wrong answer
     Read from the evidence only: the chosen option against the right one, and the time taken. Always shown as "likely";
     the student can correct it, and their choice is the one that counts. */
  const CAUSES = ['concept', 'sign', 'calc', 'unit', 'law', 'lang', 'read', 'time'];
  function numOf(x) {
    let s = String(x && typeof x === 'object' ? x.en || x.ar || x.zh : x == null ? '' : x).replace(/\$|\\[,;! ]/g, ''); const um = s.match(/\\u\{([^}]*)\}/), u = um ? um[1] : ''; s = s.replace(/\\u\{[^}]*\}/g, '').replace(/^[A-Za-z_\\]+\s*=\s*/, '').replace(/−/g, '-').replace(/\^\{?\\circ\}?|°|%/g, '').trim();
    let m = /^(-?)(\d*)\\d?frac\{(-?\d+)\}\{(\d+)\}$/.exec(s); if (m) return { v: (m[1] ? -1 : 1) * ((+m[2] || 0) + m[3] / m[4]), u };
    m = /^(-?\d+(?:\.\d+)?)(?:\s*(?:\\times|×)\s*10\^\{?(-?\d+)\}?)?$/.exec(s); if (m) return { v: +m[1] * Math.pow(10, +(m[2] || 0)), u };
    m = /^(-?)(\d*)\\sqrt\{(\d+)\}$/.exec(s); if (m) return { v: (m[1] ? -1 : 1) * (+m[2] || 1) * Math.sqrt(+m[3]), u }; return null;
  }
  const NEG = /错误|不正确|不属于|不是|不能|不可能|\bnot\b|\bexcept\b|incorrect|\bfalse\b|غير صحيح|خاطئ|ليس|لا يمكن|ما عدا/i;
  function cause(q, sel, ms) {
    if (!q || sel == null || sel === q.a) return '';
    const lim = EXPECT_MS[q.s] || 75000; if (ms > 2 * lim) return 'time';
    if (ms && ms < 7000 && q.s !== 'chinese') return 'read';
    if (q.s === 'chinese') return 'lang';
    const a = numOf(q.o[sel]), b = numOf(q.o[q.a]), raw = o => String(typeof o === 'object' ? o.en || o.ar : o).replace(/\s|\$/g, '');
    if (a && b) {
      if (a.u !== b.u && Math.abs(a.v - b.v) < 1e-9) return 'unit';
      if (b.v && Math.abs(a.v + b.v) < 1e-9) return 'sign';
      if (b.v && a.v) { const k = Math.abs(a.v / b.v), l = Math.log10(k), sci = Math.abs(l) > 0.5 && Math.abs(l - Math.round(l)) < 1e-6; if (sci || [3.6, 60, 3600].some(z => Math.abs(k / z - 1) < 0.01 || Math.abs(k * z - 1) < 0.01)) return 'unit'; }
      const nums = String((q.q && (q.q.en || q.q.ar)) || '').match(/\d+(?:\.\d+)?/g) || []; if (nums.length > 1 && nums.some(n => +n === a.v)) return 'read';
      if (b.v && a.v) { const k = Math.abs(a.v / b.v); if ([2, 0.5, 4, 0.25, 3, 1 / 3, Math.PI, 1 / Math.PI].some(z => Math.abs(k / z - 1) < 0.005) && q.s !== 'math') return 'law'; }
      if (Math.abs(a.v - b.v) <= Math.max(2, 0.35 * Math.abs(b.v))) return 'calc';
      return q.s === 'math' ? 'calc' : 'law';
    }
    const x = raw(q.o[sel]), y = raw(q.o[q.a]); if (/[+-]/.test(x + y) && x !== y && x.replace(/[+-]/g, '') === y.replace(/[+-]/g, '')) return 'sign';
    if (NEG.test(String((q.q && (q.q.en || q.q.ar)) || ''))) return 'read';
    return 'concept';
  }
  const causeOf = (q, e) => (e && e.tag) || (e && e.c) || (e && e.sel != null ? cause(q, e.sel, 0) : '') || (e && e.sk ? 'time' : 'concept');

  /* ------------------------------------------------------------ answers → notebook, timing */
  function onAnswer(q, ok, info) {
    const d = ensure(); if (!d) return;
    info = info || {};
    if (info.ms && info.ms > 1500 && info.ms < 30 * 60000) { const p = d.qt[q.id] || [0, 0]; d.qt[q.id] = [Math.round((p[0] * p[1] + info.ms) / (p[1] + 1)), p[1] + 1]; }
    const e = d.nb[q.id];
    if (!ok) {
      const lv = mastery(q.l).lv;
      if (!e) d.nb[q.id] = { w: 1, st: 0, due: now() + SRS[0] * DAY, add: now(), last: now(), sel: info.sel != null ? info.sel : null, s: q.s, l: q.l, tag: '', c: cause(q, info.sel, info.ms), arch: 0, t: now() };
      else {
        e.w = (e.w || 0) + 1; e.sel = info.sel != null ? info.sel : e.sel; e.c = cause(q, info.sel, info.ms) || e.c; if (e.sk) delete e.sk; e.last = now(); e.arch = 0;
        e.st = levelIndex(lv) <= 1 || lv === 'none' ? 0 : Math.max(0, (e.st || 0) - 2);   // weak topic: back to day 1
        e.due = now() + SRS[e.st] * DAY; e.t = now();
      }
    } else if (e && !e.arch) {
      if (info.review || now() >= (e.due || 0) - 6 * 3600000) {          // only a review answer moves the schedule on
        e.st = Math.min(SRS.length, (e.st || 0) + 1); e.ok = (e.ok || 0) + 1; e.last = now(); e.t = now();
        if (e.st >= SRS.length) { e.arch = 1; e.mastered = now(); } else e.due = now() + SRS[e.st] * DAY;
      }
    }
    checkBadges();
  }
  /* Progress made before the notebook existed: questions whose last answer was wrong enter it once, newest first and
     15 a day, so a long history does not all fall due on the same day. */
  function carryOver() {
    const d = ensure(), I = M().idx && M().idx(); if (!d || d.nbMig || !I) return 0;
    const L = M().CUR.lessonById, old = [];
    Object.keys(I).forEach(l => { if (L[l]) I[l].forEach(x => { const r = (d.ans || {})[x[0]]; if (r && !r[0] && !d.nb[x[0]]) old.push([x[0], l, r[1] || now()]); }); });
    old.sort((x, y) => y[2] - x[2]).forEach((x, i) => { d.nb[x[0]] = { w: 1, st: 0, due: now() + Math.floor(i / 15) * DAY, add: x[2], last: x[2], sel: null, s: L[x[1]].s, l: x[1], tag: '', arch: 0, t: now() }; });
    d.nbMig = now(); M().save();
    return old.length;
  }
  /* a question left blank in an exam also enters the notebook, marked as skipped */
  function onSkip(q) { const d = ensure(); if (!d || d.nb[q.id]) return; d.nb[q.id] = { w: 0, sk: 1, st: 0, due: now() + SRS[0] * DAY, add: now(), last: now(), sel: null, s: q.s, l: q.l, tag: '', c: 'time', arch: 0, t: now() }; }
  /* how well corrected mistakes are remembered: right answers among all answers given at review time */
  function retention() { const d = ensure(); let ok = 0, bad = 0; Object.values(d.nb).forEach(x => { ok += x.ok || 0; bad += Math.max(0, (x.w || 1) - 1); }); return { n: ok + bad, r: ok + bad ? ok / (ok + bad) : null }; }
  function nbList(opts) {
    const d = ensure(); opts = opts || {};
    return Object.keys(d.nb).map(id => Object.assign({ id }, d.nb[id])).filter(x => (opts.arch ? x.arch : !x.arch) && (!opts.s || x.s === opts.s) && (!opts.due || x.due <= now() + 3600000));
  }
  function dueCount(s) { return nbList({ due: true, s }).length; }
  function nbSet(id, patch) { const d = ensure(); if (!d.nb[id]) return; Object.assign(d.nb[id], patch, { t: now() }); M().save(); }
  function nbRemove(id) { const d = ensure(); delete d.nb[id]; M().save(); }

  function isSaved(id) { const x = ensure().sv[id]; return !!(x && x.on); }
  function toggleSave(id) { const d = ensure(); d.sv[id] = { on: isSaved(id) ? 0 : 1, t: now() }; M().save(); return d.sv[id].on; }
  function savedIds() { const d = ensure(); return Object.keys(d.sv).filter(k => d.sv[k].on); }
  function isLessonSaved(lid) { const x = ensure().lsv[lid]; return !!(x && x.on); }
  function toggleLesson(lid) { const d = ensure(); d.lsv[lid] = { on: isLessonSaved(lid) ? 0 : 1, t: now() }; M().save(); return d.lsv[lid].on; }
  function note(k) { const x = ensure().notes[k]; return x ? x.x || '' : ''; }
  function setNote(k, text) { const d = ensure(); d.notes[k] = { x: String(text || '').slice(0, 4000), t: now() }; M().save(); }

  /* ------------------------------------------------------------ adaptive practice */
  const TARGET_D = { none: 1, found: 1, beg: 1, int: 2, adv: 3, ready: 3 };
  function pickLesson(subjects, avoid) {
    const d = ensure(); const cands = [];
    subjects.forEach(s => lessonsOf(s).forEach(l => {
      if (!lessonItems(l.id).length) return;
      const x = mastery(l.id), w = weightOf(l.id);
      const studied = !!d.les[l.id] || x.n > 0;
      let need = (1 - x.m) * Math.sqrt(w);
      if (!studied) need *= 0.55;                        // unseen topics come after the ones being learned
      if (x.lv === 'ready') need *= 0.35;
      if (avoid && avoid[l.id]) need *= 0.6 / avoid[l.id];
      cands.push({ l, x, need, studied });
    }));
    cands.sort((a, b) => b.need - a.need);
    const top = cands.slice(0, 3); if (!top.length) return null;
    return top[Math.floor(Math.random() * top.length)];
  }
  /* returns { q, reason, kind } ; kind: review | weak | new | stretch */
  function next(subjects, session) {
    const d = ensure(); session = session || { seen: {}, per: {} };
    const BANK = M().BANK;
    // 1) a review that is due, one in four questions
    const due = nbList({ due: true }).filter(x => subjects.includes(x.s) && !session.seen[x.id] && M().QBY[x.id]);
    if (due.length && (session.n || 0) % 4 === 0) {
      const e = due.sort((a, b) => a.due - b.due)[0], q = M().QBY[e.id];
      const days = Math.max(1, Math.round((now() - (e.last || e.add)) / DAY));
      return { q, kind: 'review', reason: T('مراجعة مجدولة: أخطأت في هذا السؤال قبل ' + M().N(days) + ' يوم — الإجابة الصحيحة الآن تنقله إلى المرحلة التالية من المراجعة.', 'Scheduled review: you missed this ' + days + ' day(s) ago — a correct answer moves it to the next review stage.', '计划复习：你 ' + days + ' 天前做错了这道题，答对后进入下一复习阶段。') };
    }
    const pick = pickLesson(subjects, session.per); if (!pick) return null;
    const { l, x } = pick; const lv = x.lv;
    let td = TARGET_D[lv] || 1;
    if (lv === 'int' && x.raw != null && x.raw > 0.75) td = 3;
    const pool = BANK.filter(q => q.l === l.id && !session.seen[q.id]);
    const unseen = pool.filter(q => !d.ans[q.id]);
    if (lv === 'ready' && Math.random() < 0.3) td = 4; // a challenge now and then for students who are ready
    const byD = dd => (unseen.length ? unseen : pool).filter(q => (q.d || 2) === dd);
    let cand = byD(td); if (!cand.length) cand = byD(td >= 3 ? td - 1 : td + 1); if (!cand.length) cand = byD(td === 1 ? 2 : td - 1); if (!cand.length) cand = unseen.length ? unseen : pool;
    if (!cand.length) return null;
    // prefer real exam questions at the top levels
    if (td >= 2) { const ex = cand.filter(q => q.src && q.src.k !== 'trial'); if (ex.length) cand = ex; }
    const q = cand[Math.floor(Math.random() * cand.length)];
    session.per[l.id] = (session.per[l.id] || 0) + 1;
    const pct = Math.round(x.m * 100), title = M().L(l.title), dn = [, T('سهل', 'easy', '简单'), T('متوسط', 'medium', '中等'), T('صعب', 'hard', '较难'), T('من مستوى التحدي', 'challenge', '挑战')][q.d || 2];
    let reason, kind;
    if (x.n === 0) { kind = 'new'; reason = T('موضوع لم تتدرّب عليه بعد: «' + title + '». نبدأ بسؤال ' + dn + ' لقياس مستواك فيه.', 'A topic you have not practised yet: “' + title + '”. Starting with an ' + dn + ' question to measure your level.', '你还没练过的主题：「' + title + '」。先用一道' + dn + '题测一测。'); }
    else if (levelIndex(lv) <= 1) { kind = 'weak'; reason = T('إتقانك في «' + title + '» حوالي ' + M().N(pct) + '% (' + levelName(lv) + '). سؤال ' + dn + ' لتثبيت الأساس قبل رفع الصعوبة.', 'Your mastery of “' + title + '” is about ' + pct + '% (' + levelName(lv) + '). An ' + dn + ' question to build the base before raising difficulty.', '你在「' + title + '」的掌握度约 ' + pct + '%（' + levelName(lv) + '）。先做一道' + dn + '题打好基础。'); }
    else if (td >= 3) { kind = 'stretch'; reason = T('أداؤك جيد في «' + title + '» (' + M().N(pct) + '%). سؤال صعب من مستوى الاختبار لترفع مستواك.', 'You are doing well in “' + title + '” (' + pct + '%). A hard, exam-level question to push further.', '你在「' + title + '」表现不错（' + pct + '%）。来一道考试难度的题。'); }
    else { kind = 'weak'; reason = T('«' + title + '» من أكثر المواضيع التي تحتاج تدريبًا الآن (إتقان ' + M().N(pct) + '%، مستوى ' + levelName(lv) + ').', '“' + title + '” is one of the topics that needs practice most right now (' + pct + '% mastery, ' + levelName(lv) + ').', '「' + title + '」是你现在最需要练习的主题之一（掌握度 ' + pct + '%，' + levelName(lv) + '）。'); }
    return { q, kind, reason, lesson: l, level: lv };
  }

  /* ------------------------------------------------------------ recommendations for the dashboard */
  function recommendations(subjects) {
    const d = ensure(), out = [];
    const due = nbList({ due: true }).filter(x => subjects.includes(x.s)).length;
    if (due) out.push({ ico: 'refresh', href: '#/notebook?due=1', text: T('راجع ' + M().N(due) + ' سؤالًا حان موعد مراجعته في دفتر الأخطاء', 'Review ' + due + ' question(s) due in your mistake notebook', '复习错题本中到期的 ' + due + ' 道题'), why: T('المراجعة في موعدها تثبّت ما تعلّمته وتمنع تكرار الخطأ.', 'Reviewing on time locks in what you learned.', '按时复习能巩固所学。') });
    const labDue = Object.values(d.lab || {}).filter(r => r.due && r.due <= now() + 3600000).length;
    if (labDue) out.push({ ico: 'target', href: '#/mastery', text: T('ثبّت ' + M().N(labDue) + ' من الأفكار التي أتقنتها قبل أن تُنسى', 'Refresh ' + labDue + ' mastered idea(s) before they fade', '巩固 ' + labDue + ' 个已掌握考点'), why: T('مراجعة من ثلاثة أسئلة لكل فكرة في موعدها.', 'Three questions per idea, on schedule.', '每个考点三道题，按期复习。') });
    const weak = [];
    subjects.forEach(s => lessonsOf(s).forEach(l => { const x = mastery(l.id); if (x.n >= 3 && levelIndex(x.lv) <= 1) weak.push({ l, x }); }));
    weak.sort((a, b) => a.x.m - b.x.m).slice(0, 2).forEach(({ l, x }) => out.push({ ico: 'target', href: '#/adaptive?l=' + l.id, text: T('تدرّب على «' + M().L(l.title) + '» — إتقانك ' + M().N(Math.round(x.m * 100)) + '%', 'Practise “' + M().L(l.title) + '” — ' + Math.round(x.m * 100) + '% mastery', '练习「' + M().L(l.title) + '」— 掌握度 ' + Math.round(x.m * 100) + '%'), why: T('من أضعف مواضيعك حسب إجاباتك (' + M().N(x.n) + ' إجابة).', 'One of your weakest topics, from ' + x.n + ' answers.', '根据你的 ' + x.n + ' 次作答，这是较弱的主题。') }));
    const lastMock = (d.mocks || []).slice(-1)[0];
    const days = lastMock ? Math.floor((now() - lastMock.date) / DAY) : null;
    if (days == null || days >= 7) out.push({ ico: 'timer', href: '#/mocks', text: days == null ? T('جرّب أول اختبار تجريبي كامل بالوقت', 'Take your first full timed mock exam', '完成第一次完整计时模考') : T('آخر اختبار تجريبي كان قبل ' + M().N(days) + ' يومًا — حان وقت اختبار جديد', 'Your last mock was ' + days + ' days ago — time for a new one', '距上次模考已 ' + days + ' 天'), why: T('الاختبار الكامل يقيس سرعتك وتحمّلك، لا معرفتك فقط.', 'A full exam measures pace and stamina, not only knowledge.', '完整模考检验速度与耐力。') });
    subjects.some(s => { const l = lessonsOf(s).find(x => !d.les[x.id]); if (l) { out.push({ ico: 'book', href: '#/lesson/' + l.id, text: T('ابدأ الدرس التالي: «' + M().L(l.title) + '»', 'Start the next lesson: “' + M().L(l.title) + '”', '开始下一课：「' + M().L(l.title) + '」'), why: T('حسب ترتيب المنهج في ' + M().L(M().SUBJ[s].name) + '.', 'Next in the ' + M().L(M().SUBJ[s].name) + ' syllabus order.', '按' + M().L(M().SUBJ[s].name) + '大纲顺序。') }); return true; } return false; });
    if (!Object.keys(d.place || {}).length) out.push({ ico: 'target', href: '#/placement', text: T('اختبر مستواك مجانًا لتحصل على خطة مناسبة لك', 'Take the free placement test for a plan that fits you', '参加免费水平测试，获得适合你的计划'), why: T('عشرة أسئلة لكل مادة تكفي لبداية دقيقة.', 'Ten questions per subject are enough for a good start.', '每科十道题即可。') });
    return out.slice(0, 4);
  }

  /* ------------------------------------------------------------ goals, streak, badges, weekly */
  const dayKey = dt => dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  function today() { const d = ensure(), a = d.act[dayKey(new Date())] || {}; return { q: a.q || 0, c: a.c || 0, m: a.m || 0, w: a.w || 0, l: a.l || 0 }; }
  function goal() { return ensure().goal; }
  function setGoal(g) { const d = ensure(); d.goal = Object.assign({}, d.goal, g, { t: now() }); M().save(); }
  function weekKey(dt) { dt = dt ? new Date(dt) : new Date(); const t = new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = t.getUTCFullYear(); const wk = Math.ceil(((t - Date.UTC(y, 0, 1)) / DAY + 1) / 7); return y + '-W' + String(wk).padStart(2, '0'); }
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  /* the same 12 questions for every student in a given week: past-exam questions, mixed difficulty */
  function weeklySet(s) {
    const wk = weekKey(), pool = M().BANK.filter(q => q.s === s && q.src && q.src.k !== 'trial' && !q.passage).slice().sort((a, b) => hash(wk + a.id) - hash(wk + b.id));
    return pool.slice(0, 12);
  }
  function weekStats(offset) {
    const d = ensure(), end = new Date(); end.setDate(end.getDate() - 7 * (offset || 0));
    let q = 0, c = 0, m = 0, l = 0, days = 0;
    for (let i = 0; i < 7; i++) { const x = new Date(end); x.setDate(end.getDate() - i); const a = d.act[dayKey(x)]; if (a) { q += a.q || 0; c += a.c || 0; m += a.m || 0; l += a.l || 0; if (a.q || a.m || a.l) days++; } }
    const mocks = (d.mocks || []).filter(x => x.date <= end.getTime() && x.date > end.getTime() - 7 * DAY);
    return { q, c, m, l, days, acc: q ? c / q : null, mocks };
  }
  const BADGES = [
    { k: 'first10', ico: 'check', t: () => T('أول ١٠ إجابات صحيحة', 'First 10 correct answers', '首次答对10题'), ok: d => Object.values(d.ans).filter(r => r[0]).length >= 10 },
    { k: 'q100', ico: 'layers', t: () => T('١٠٠ سؤال محلول', '100 questions solved', '完成100题'), ok: d => Object.keys(d.ans).length >= 100 },
    { k: 'q500', ico: 'layers', t: () => T('٥٠٠ سؤال محلول', '500 questions solved', '完成500题'), ok: d => Object.keys(d.ans).length >= 500 },
    { k: 'streak7', ico: 'flame', t: () => T('٧ أيام متتالية', '7-day streak', '连续7天'), ok: () => M().streak() >= 7 },
    { k: 'streak30', ico: 'flame', t: () => T('٣٠ يومًا متتالية', '30-day streak', '连续30天'), ok: () => M().streak() >= 30 },
    { k: 'mock1', ico: 'timer', t: () => T('أول اختبار تجريبي كامل', 'First full mock exam', '首次完整模考'), ok: d => (d.mocks || []).some(x => x.total >= 40) },
    { k: 'mock80', ico: 'trophy', t: () => T('٨٠٪ أو أكثر في اختبار تجريبي', '80%+ in a mock exam', '模考80%以上'), ok: d => (d.mocks || []).some(x => x.total >= 20 && x.score / x.total >= 0.8) },
    { k: 'review10', ico: 'refresh', t: () => T('أتقنت ١٠ أخطاء بالمراجعة', '10 mistakes mastered by review', '通过复习掌握10道错题'), ok: d => Object.values(d.nb).filter(x => x.mastered).length >= 10 }
  ].concat(['math', 'physics', 'chemistry', 'chinese'].map(s => ({ k: 'm-' + s, ico: 'medal', s, t: () => T('إتقان ' + M().L(M().SUBJ[s].name), M().L(M().SUBJ[s].name) + ' mastery', M().L(M().SUBJ[s].name) + '精通'), ok: () => { const r = readiness(s); return r.n >= 60 && r.r >= 0.8 && r.cov >= 0.8; } })));
  let checking = false;
  function checkBadges() {
    if (checking) return []; checking = true; const d = ensure(), got = [];
    try { BADGES.forEach(b => { if (!d.badges[b.k] && b.ok(d)) { d.badges[b.k] = now(); got.push(b); } }); } catch (e) { }
    checking = false;
    if (got.length && M().toast) setTimeout(() => M().toast(T('وسام جديد: ', 'New badge: ', '新徽章：') + got[0].t()), 400);
    return got;
  }

  /* ------------------------------------------------------------ sync: merge the new fields of two records */
  function newer(a, b) { if (!a) return b; if (!b) return a; return (a.t || a.last || 0) >= (b.t || b.last || 0) ? a : b; }
  function mergeMaps(a, b) { const o = Object.assign({}, b || {}); Object.keys(a || {}).forEach(k => { o[k] = newer(a[k], o[k]); }); return o; }
  function merge(o, a, b) {
    a = a || {}; b = b || {};
    ['nb', 'sv', 'notes', 'lsv', 'vocab', 'place', 'wk', 'lo', 'award', 'lab'].forEach(k => { o[k] = mergeMaps(a[k], b[k]); });
    o.qt = Object.assign({}, b.qt || {}); Object.keys(a.qt || {}).forEach(k => { if (!o.qt[k] || (a.qt[k][1] || 0) > (o.qt[k][1] || 0)) o.qt[k] = a.qt[k]; });
    const done = x => !Object.keys(x.ans || {}).length || x.nbMig;           // a copy from the older version still has mistakes to carry over
    o.nbMig = done(a) && done(b) ? Math.max(a.nbMig || 0, b.nbMig || 0) : 0;
    o.badges = Object.assign({}, b.badges || {}, a.badges || {});
    o.goal = newer(a.goal, b.goal) || { q: 20, min: 30, words: 10, t: 0 };
    o.prof = newer(a.prof, b.prof) || null; o.fin = newer(a.fin, b.fin) || null;
    return o;
  }

  window.MEEP_ENGINE = { SRS, LEVELS, LV_NAME, EXPECT_MS, ensure, mastery, readiness, subjectLevel, levelName, levelIndex, weightOf, lessonsOf, lessonItems, lessonOfId, diffOf, CAUSES, cause, numOf, causeOf, onSkip, retention, onAnswer, carryOver, nbList, dueCount, nbSet, nbRemove, isSaved, toggleSave, savedIds, isLessonSaved, toggleLesson, note, setNote, next, recommendations, today, goal, setGoal, weekKey, weeklySet, weekStats, BADGES, checkBadges, merge, dayKey, hash };
})();
