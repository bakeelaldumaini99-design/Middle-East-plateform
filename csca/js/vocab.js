/* CSCA Academic Academy — Chinese vocabulary trainer.
   Words come from WORDBANK (mathematics, physics, chemistry and exam-language terms) and ZH.words (general
   Chinese). Example sentences (WORD_EX) are real sentences from the question bank and grammar drills, chosen at
   build time; a word without one shows none. Progress is saved per word in D.vocab and synced with the account:
   {st: SRS stage, due, n: reviews, ok, w: wrong count, hard, last, t}. */
(function () {
  'use strict';
  const M = () => window.MEEP, E = () => window.MEEP_ENGINE;
  const ic = n => window.ICO ? ICO(n) : '';
  const lg = () => M().prefs().lang;
  const T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const N = n => M().N(n);
  const DAY = 86400000, SRS = [1, 3, 7, 14, 30, 60];
  const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------------------------------------------------------------- the word list */
  let WL = null;
  const CATS = () => [
    ['math', 'sigma', M().L(M().SUBJ.math.name)], ['physics', 'atom', M().L(M().SUBJ.physics.name)], ['chemistry', 'flask', M().L(M().SUBJ.chemistry.name)],
    ['exam', 'file', T('لغة الاختبار', 'Exam language', '考试用语')], ['c', 'users', T('الحياة الجامعية', 'Campus life', '校园生活')], ['s', 'book', T('الدراسة والعلوم', 'Study and science', '学习与科学')], ['h', 'globe', T('الثقافة', 'Culture', '文化')], ['my', 'bookmark', T('كلمات حفظتها من الأسئلة', 'Saved from questions', '题中收藏')]
  ];
  function words() {
    if (WL) return WL;
    const W = window.WORDBANK || {}, seen = new Set(), out = [];
    ['math', 'physics', 'chemistry', 'exam'].forEach(c => (W[c] || []).forEach(w => { if (seen.has(w[2])) return; seen.add(w[2]); out.push({ zh: w[2], py: w[3], ar: w[0], en: w[1], c }); }));
    ((window.ZH && ZH.words) || []).forEach(w => { if (seen.has(w[0])) return; seen.add(w[0]); out.push({ zh: w[0], py: w[1], en: w[2], ar: w[3], c: w[4] || 'c' }); });
    const V = M().data().vocab || {}; Object.keys(V).forEach(k => { const x = V[k] && V[k].x; if (!x || seen.has(k) || !/^[\u4e00-\u9fff]{1,12}$/.test(k)) return; seen.add(k); out.push({ zh: k, py: String(x[0]), ar: String(x[1]), en: String(x[2]), c: 'my' }); });
    return (WL = out);
  }
  /* a word saved while reading: due at once; words that are not in the trainer keep their meaning in the record */
  function add(w) { const D = M().data(); D.vocab = D.vocab || {}; if (D.vocab[w.zh]) return; const now = Date.now(), r = { st: 0, due: now, n: 0, ok: 0, w: 0, hard: 0, t: now }; if (!words().some(x => x.zh === w.zh)) r.x = [w.py, w.ar, w.en]; D.vocab[w.zh] = r; WL = null; M().save(); }
  const VAPI = { words, add, sayBtn: (t, id) => sayBtn(t, id), bindSay: el => bindSay(el), say: (t, r) => say(t, r), canSpeak: () => canSpeak() };
  const mean = w => lg() === 'ar' ? w.ar : w.en;
  const other = w => lg() === 'ar' ? w.en : w.ar;
  const rec = w => (M().data().vocab || {})[w.zh];
  const isDue = (r, now) => r && r.st > 0 && r.due <= now;
  function counts(list) {
    const now = Date.now(); let learned = 0, due = 0, mastered = 0, hard = 0;
    list.forEach(w => { const r = rec(w); if (!r) return; if (r.st > 0) learned++; if (isDue(r, now)) due++; if (r.st >= 4) mastered++; if (r.hard) hard++; });
    return { learned, due, mastered, hard, fresh: list.length - list.filter(rec).length };
  }

  /* ---------------------------------------------------------------- saving */
  function grade(w, g) { // g: 0 again, 1 hard, 2 good, 3 easy
    const D = M().data(); D.vocab = D.vocab || {};
    const r = Object.assign({ st: 0, due: 0, n: 0, ok: 0, w: 0, hard: 0 }, D.vocab[w.zh]), now = Date.now();
    r.n++; r.last = now; r.t = now;
    if (g === 0) { r.w++; r.st = Math.max(0, r.st - 2); r.due = now + 10 * 60000; if (r.w >= 2) r.hard = 1; }
    else if (g === 1) { r.ok++; r.st = Math.max(1, r.st); r.due = now + Math.max(1, SRS[r.st - 1] / 2) * DAY; }
    else { r.ok++; r.st = Math.min(SRS.length, r.st + (g === 3 ? 2 : 1)); r.due = now + SRS[r.st - 1] * DAY; if (r.hard && r.ok >= r.w + 3) r.hard = 0; }
    D.vocab[w.zh] = r;
    M().act('w'); M().save();
    return r;
  }
  /* a quiz answer counts too: wrong moves the word back, right on a due word moves it on */
  function quizAnswer(w, ok) {
    const r = rec(w), now = Date.now();
    if (!ok) return grade(w, 0);
    if (!r || r.st === 0 || r.due <= now) return grade(w, 2);
    const D = M().data(); D.vocab[w.zh] = Object.assign({}, r, { ok: r.ok + 1, n: r.n + 1, last: now, t: now }); M().act('w'); M().save();
  }
  const toggleHard = w => { const D = M().data(), r = Object.assign({ st: 0, due: 0, n: 0, ok: 0, w: 0 }, D.vocab[w.zh]); r.hard = r.hard ? 0 : 1; r.t = Date.now(); D.vocab[w.zh] = r; M().save(); return r.hard; };
  const ivLabel = days => days < 1 ? T('١٠ دقائق', '10 min', '10分钟') : N(Math.round(days)) + T(' يوم', ' d', '天');

  /* ---------------------------------------------------------------- audio */
  let zhVoice = null;
  function voices() { try { const v = speechSynthesis.getVoices(); zhVoice = v.find(x => /^zh(-|_)?(CN|Hans)?/i.test(x.lang)) || v.find(x => /^zh/i.test(x.lang)) || null; } catch (e) { zhVoice = null; } return zhVoice; }
  try { if (window.speechSynthesis) { voices(); speechSynthesis.onvoiceschanged = voices; } } catch (e) { }
  const canSpeak = () => !!(window.speechSynthesis && (zhVoice || voices()));
  function say(t, rate) { try { const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-CN'; if (zhVoice) u.voice = zhVoice; u.rate = rate || .8; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } }
  const sayBtn = (t, id) => '<button type="button" class="btn ghost sm vc-say"' + (id ? ' id="' + id + '"' : '') + ' data-z="' + esc(t) + '" aria-label="' + esc(T('استمع للنطق', 'Listen', '听发音')) + '">' + ic('volume') + '</button>';
  const bindSay = el => el.querySelectorAll('.vc-say').forEach(b => b.onclick = e => { e.stopPropagation(); say(b.dataset.z); });

  /* ---------------------------------------------------------------- page */
  function vWords(v, params) {
    const all = words(), mode = params.get('m') || 'home', cat = params.get('c') || 'all';
    const list = cat === 'all' ? all : cat === 'hard' ? all.filter(w => (rec(w) || {}).hard) : all.filter(w => w.c === cat);
    const base = '#/words?' + (cat !== 'all' ? 'c=' + cat + '&' : '');
    const tabs = [['home', 'grid', T('اليوم', 'Today', '今日')], ['learn', 'cards', T('بطاقات المراجعة', 'Flashcards', '记忆卡片')], ['listen', 'headphones', T('اختبار الاستماع', 'Listening test', '听力测试')], ['quiz', 'check', T('اختبار المعنى', 'Meaning quiz', '词义测试')], ['match', 'columns', T('التوصيل', 'Matching', '连线')], ['browse', 'list', T('كل الكلمات', 'All words', '全部词汇')]];
    v.innerHTML = '<div class="crumbs"><a href="#/home">' + T('لوحتي', 'Dashboard', '主页') + '</a> / ' + T('المصطلحات الصينية', 'Chinese terms', '中文术语') + '</div>' +
      '<h1>' + ic('hanzi') + ' ' + T('مدرّب المصطلحات الصينية', 'Chinese vocabulary trainer', '中文词汇训练') + '</h1>' +
      '<p class="muted">' + N(all.length) + T(' كلمة ومصطلحًا بالحروف الصينية والبينيين والعربية والإنجليزية، مع مراجعة متباعدة تحفظ تقدّمك تلقائيًا.', ' words and terms with characters, pinyin, Arabic and English, and spaced review that saves your progress automatically.', ' 个词语，含汉字、拼音、阿拉伯语和英语，间隔复习自动保存进度。') + '</p>' +
      '<div class="seg vc-tabs" role="tablist">' + tabs.map(t => '<a role="tab" href="' + base + 'm=' + t[0] + '" class="' + (t[0] === mode ? 'on' : '') + '" aria-selected="' + (t[0] === mode) + '">' + ic(t[1]) + '<span>' + t[2] + '</span></a>').join('') + '</div>' +
      '<div class="chips vc-cats"><a class="chip' + (cat === 'all' ? ' on' : '') + '" href="#/words?m=' + mode + '">' + T('الكل', 'All', '全部') + ' <small class="num">' + N(all.length) + '</small></a>' + CATS().map(c => { const n = all.filter(w => w.c === c[0]).length; return n ? '<a class="chip' + (cat === c[0] ? ' on' : '') + '" href="#/words?c=' + c[0] + '&m=' + mode + '">' + ic(c[1]) + ' ' + esc(c[2]) + ' <small class="num">' + N(n) + '</small></a>' : ''; }).join('') +
      '<a class="chip' + (cat === 'hard' ? ' on' : '') + '" href="#/words?c=hard&m=' + mode + '">' + ic('flag') + ' ' + T('الكلمات الصعبة', 'Hard words', '难词') + ' <small class="num">' + N(counts(all).hard) + '</small></a></div>' +
      '<div id="vcOut"></div>';
    const out = v.querySelector('#vcOut');
    if (!list.length) { out.innerHTML = '<div class="card empty">' + ic('flag') + '<p>' + (cat === 'hard' ? T('لا توجد كلمات صعبة بعد. الكلمة التي تخطئ فيها مرتين، أو التي تعلّمها بنفسك، تظهر هنا.', 'No hard words yet. A word you miss twice, or mark yourself, appears here.', '暂无难词。答错两次或手动标记的词会出现在这里。') : M().t('noData')) + '</p></div>'; return; }
    ({ home, learn, listen, quiz, match, browse }[mode] || home)(out, list, base, all);
  }

  /* today: goal, numbers, what to do next */
  function home(out, list, base, all) {
    const c = counts(list), g = E().goal().words || 10, done = E().today().w, voice = canSpeak();
    const k = (i, l, val, sub) => '<div class="kpi2 card"><span class="k-i">' + ic(i) + '</span><span class="k-l">' + l + '</span><b class="k-v num">' + val + '</b>' + (sub ? '<small class="muted">' + sub + '</small>' : '') + '</div>';
    out.innerHTML = '<div class="dg dg-kpi">' + k('refresh', T('مستحقة للمراجعة الآن', 'Due for review now', '待复习'), N(c.due)) + k('cards', T('كلمات بدأت تعلّمها', 'Words started', '已学'), N(c.learned), N(c.fresh) + T(' لم تبدأها بعد', ' not started', ' 个未学')) + k('award', T('أتقنتها', 'Mastered', '已掌握'), N(c.mastered), T('ثبتت ١٤ يومًا أو أكثر', 'stable for 14+ days', '间隔14天以上')) + k('flag', T('كلمات صعبة', 'Hard words', '难词'), N(c.hard)) + '</div>' +
      '<section class="card"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:10px"><div style="flex:1;min-width:220px"><h2 class="h3" style="margin:0 0 8px">' + ic('target') + ' ' + T('هدف اليوم', 'Today\'s goal', '今日目标') + '</h2><div class="goal"><div class="row" style="justify-content:space-between"><span>' + T('كلمات راجعتها اليوم', 'Words reviewed today', '今日复习词数') + '</span><b class="num">' + N(done) + ' / ' + N(g) + '</b></div><div class="bar"><i style="width:' + Math.min(100, done / g * 100) + '%"></i></div></div></div>' +
      '<label class="vc-goal">' + T('الهدف اليومي', 'Daily goal', '每日目标') + ' <select id="vcG">' + [5, 10, 15, 20, 30, 50].map(n => '<option value="' + n + '"' + (n === g ? ' selected' : '') + '>' + N(n) + '</option>').join('') + '</select></label></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px"><a class="btn gold" href="' + base + 'm=learn">' + ic('play') + ' ' + (c.due ? T('راجع ' + N(c.due) + ' كلمة مستحقة', 'Review ' + c.due + ' due words', '复习 ' + c.due + ' 个词') : T('تعلّم كلمات جديدة', 'Learn new words', '学习新词')) + '</a><a class="btn ghost" href="' + base + 'm=listen">' + ic('headphones') + ' ' + T('اختبار الاستماع', 'Listening test', '听力测试') + '</a><a class="btn ghost" href="' + base + 'm=quiz">' + ic('check') + ' ' + T('اختبار المعنى', 'Meaning quiz', '词义测试') + '</a><a class="btn ghost" href="' + base + 'm=match">' + ic('columns') + ' ' + T('التوصيل', 'Matching', '连线') + '</a></div>' +
      (voice ? '' : '<p class="muted" style="font-size:13px;margin-top:10px">' + ic('info') + ' ' + T('لم نجد صوتًا صينيًا في متصفحك، لذلك يعرض اختبار الاستماع البينيين بدل الصوت. يمكنك إضافة الصوت الصيني من إعدادات الجهاز.', 'Your browser has no Chinese voice, so the listening test shows pinyin instead of sound. You can add a Chinese voice in your device settings.', '浏览器没有中文语音，听力测试将显示拼音。可在设备设置中添加中文语音。') + '</p>') + '</section>' +
      '<section class="card"><h2 class="h3">' + ic('chart') + ' ' + T('تقدّمك حسب القسم', 'Progress by group', '分类进度') + '</h2><table class="tbl"><thead><tr><th>' + T('القسم', 'Group', '分类') + '</th><th>' + T('الكلمات', 'Words', '词数') + '</th><th>' + T('بدأتها', 'Started', '已学') + '</th><th>' + T('أتقنتها', 'Mastered', '掌握') + '</th><th>' + T('مستحقة', 'Due', '待复习') + '</th></tr></thead><tbody>' +
      CATS().map(ct => { const l2 = all.filter(w => w.c === ct[0]); if (!l2.length) return ''; const c2 = counts(l2); return '<tr><td><a href="#/words?c=' + ct[0] + '">' + esc(ct[2]) + '</a></td><td class="num">' + N(l2.length) + '</td><td class="num">' + N(c2.learned) + '</td><td class="num">' + N(c2.mastered) + '</td><td class="num">' + N(c2.due) + '</td></tr>'; }).join('') + '</tbody></table></section>';
    out.querySelector('#vcG').onchange = e => { E().setGoal({ words: +e.target.value }); home(out, list, base, all); };
  }

  /* flashcards with spaced review: due words first, then new words up to the daily goal */
  function learn(out, list, base) {
    const now = Date.now(), g = E().goal().words || 10;
    const due = list.filter(w => isDue(rec(w), now)).sort((a, b) => rec(a).due - rec(b).due);
    const again = list.filter(w => { const r = rec(w); return r && r.st === 0; });
    const fresh = list.filter(w => !rec(w));
    const q = due.concat(again.filter(w => !due.includes(w))).slice(0, 40);
    const need = Math.max(0, Math.max(g - E().today().w, 5) - q.length);
    q.push(...fresh.slice(0, need));
    if (!q.length) { out.innerHTML = '<div class="card empty">' + ic('check') + '<p>' + T('لا كلمات مستحقة الآن في هذا القسم. عُد لاحقًا أو اختر قسمًا آخر.', 'Nothing due in this group now. Come back later or choose another group.', '该分类暂无待复习词。') + '</p><a class="btn ghost" href="' + base + 'm=quiz">' + T('اختبار المعنى', 'Meaning quiz', '词义测试') + '</a></div>'; return; }
    let i = 0, shown = false, right = 0;
    const total = q.length;
    function draw() {
      if (i >= q.length) {
        out.innerHTML = '<div class="card empty">' + ic('award') + '<h2>' + T('أنهيت الجلسة', 'Session complete', '完成') + '</h2><p class="num">' + N(right) + ' / ' + N(total) + T(' عرفتها من أول مرة', ' known first time', ' 一次答对') + '</p><div class="row" style="gap:8px;justify-content:center"><a class="btn" href="' + base + 'm=home">' + T('اليوم', 'Today', '今日') + '</a><a class="btn ghost" href="' + base + 'm=quiz">' + T('اختبار المعنى', 'Meaning quiz', '词义测试') + '</a></div></div>';
        return;
      }
      const w = q[i], r = rec(w), ex = (window.WORD_EX || {})[w.zh];
      const st = r ? r.st : 0, nxt = [0, Math.max(1, SRS[Math.max(1, st) - 1] / 2), SRS[Math.min(SRS.length, st + 1) - 1], SRS[Math.min(SRS.length, st + 2) - 1]];
      out.innerHTML = '<div class="vc-prog"><span class="num">' + N(i + 1) + ' / ' + N(q.length) + '</span><div class="bar"><i style="width:' + (i / q.length * 100) + '%"></i></div>' + (!r ? '<span class="pill">' + T('كلمة جديدة', 'New word', '新词') + '</span>' : r.hard ? '<span class="pill exam">' + ic('flag') + ' ' + T('صعبة', 'Hard', '难') + '</span>' : '') + '</div>' +
        '<div class="card vc-card" id="vcC" tabindex="0" role="button" aria-label="' + esc(T('اضغط لإظهار المعنى', 'Tap to show the meaning', '点击显示释义')) + '"><div class="vc-zh zh" lang="zh">' + esc(w.zh) + '</div><div class="vc-py" lang="zh-Latn">' + esc(w.py) + '</div>' + sayBtn(w.zh) +
        (shown ? '<div class="vc-back"><div class="vc-mean">' + esc(mean(w)) + '</div><div class="muted">' + esc(other(w)) + '</div>' + exHTML(ex) + '</div>' : '<div class="muted vc-hint">' + T('تذكّر المعنى، ثم اضغط البطاقة أو مفتاح المسافة', 'Recall the meaning, then tap the card or press Space', '先回忆词义，再点击卡片或按空格') + '</div>') + '</div>' +
        (shown ? '<div class="vc-grade">' + [[0, T('لم أعرفها', 'Again', '不会'), 'bad'], [1, T('صعبة', 'Hard', '模糊'), ''], [2, T('عرفتها', 'Good', '会'), ''], [3, T('سهلة جدًا', 'Easy', '简单'), 'ok']].map(x => '<button type="button" class="btn ' + (x[0] === 2 ? '' : 'ghost') + ' vc-g ' + x[2] + '" data-g="' + x[0] + '"><b>' + x[1] + '</b><small class="num">' + ivLabel(nxt[x[0]]) + '</small><kbd>' + (x[0] + 1) + '</kbd></button>').join('') + '</div>' : '');
      bindSay(out); bindEx(out);
      const c = out.querySelector('#vcC');
      c.onclick = () => { if (!shown) { shown = true; draw(); } };
      out.querySelectorAll('.vc-g').forEach(b => b.onclick = () => rate(+b.dataset.g));
      if (!r && !shown && canSpeak()) say(w.zh);
    }
    function rate(gv) { const w = q[i]; const firstTime = !q.slice(0, i).includes(w); grade(w, gv); if (gv === 0) { q.push(w); } else if (firstTime && gv >= 2) right++; i++; shown = false; draw(); window.scrollTo(0, 0); }
    const keys = e => { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === ' ' && !shown) { e.preventDefault(); shown = true; draw(); } else if (shown && /^[1-4]$/.test(e.key)) rate(+e.key - 1); };
    document.addEventListener('keydown', keys); M().setCleanup(() => document.removeEventListener('keydown', keys));
    draw();
  }
  function exHTML(ex) {
    if (!ex) return '';
    const row = (x, l) => x ? '<div class="vc-ex"><span class="pill">' + l + '</span><span class="zh" lang="zh">' + esc(x[0]) + '</span>' + sayBtn(x[0]) + (x[1] ? '<a href="#/q/' + esc(x[1]) + '" class="muted" style="font-size:12px">' + T('من سؤال حقيقي', 'from a real question', '出自真题') + '</a>' : '') + '</div>' : '';
    return '<div class="vc-exs">' + row(ex.s, T('مثال بسيط', 'Simple', '简单例句')) + row(ex.a, T('مثال أكاديمي', 'Academic', '学术例句')) + '</div>';
  }
  const bindEx = el => el.querySelectorAll('.vc-ex a').forEach(a => a.onclick = e => e.stopPropagation());

  /* multiple-choice rounds: listening (hear it, choose the characters) and meaning (both directions) */
  function mcq(out, list, base, kind) {
    const all = words();
    const now = Date.now();
    // due and weak words first, then the rest
    const pri = w => { const r = rec(w); return !r ? 1 : r.hard ? -2 : isDue(r, now) ? -1 : r.st >= 4 ? 3 : 0; };
    const pool = sh(list.slice()).sort((a, b) => pri(a) - pri(b)).slice(0, 10);
    const voice = canSpeak();
    let i = 0, score = 0; const wrong = [];
    function opts(w) {
      const same = all.filter(x => x !== w && x.c === w.c && x.zh.length === w.zh.length), rest = all.filter(x => x !== w && !same.includes(x));
      return sh([w].concat(sh(same).slice(0, 3), sh(rest)).slice(0, 4).filter((x, k, a) => a.findIndex(y => mean(y) === mean(x)) === k).concat(sh(rest)).filter((x, k, a) => a.indexOf(x) === k).slice(0, 4));
    }
    function draw() {
      if (i >= pool.length) {
        out.innerHTML = '<div class="card empty">' + ic(score >= pool.length * .8 ? 'award' : 'chart') + '<h2 class="num">' + N(score) + ' / ' + N(pool.length) + '</h2>' + (wrong.length ? '<p>' + T('راجع هذه الكلمات:', 'Review these words:', '复习这些词：') + '</p><div class="vc-wl">' + wrong.map(w => '<span><b class="zh" lang="zh">' + esc(w.zh) + '</b> <small><span class="py">' + esc(w.py) + ' · </span>' + esc(mean(w)) + '</small></span>').join('') + '</div>' : '') + '<div class="row" style="gap:8px;justify-content:center;margin-top:12px"><button type="button" class="btn" id="vcAgain">' + T('جولة أخرى', 'Another round', '再来一轮') + '</button><a class="btn ghost" href="' + base + 'm=home">' + T('اليوم', 'Today', '今日') + '</a></div></div>';
        out.querySelector('#vcAgain').onclick = () => mcq(out, list, base, kind);
        return;
      }
      const w = pool[i], o = opts(w), dir = kind === 'listen' ? 'listen' : (i % 2 ? 'rev' : 'fwd');
      let prompt, label;
      if (dir === 'listen') { prompt = voice ? '<button type="button" class="btn gold vc-play" id="vcPlay">' + ic('volume') + ' ' + T('استمع مرة أخرى', 'Play again', '再听一遍') + '</button><button type="button" class="btn ghost sm" id="vcSlow">' + T('أبطأ', 'Slower', '慢速') + '</button>' : '<div class="vc-py big" lang="zh-Latn">' + esc(w.py) + '</div>'; label = voice ? T('استمع واختر الكلمة التي سمعتها', 'Listen and choose the word you heard', '听音选词') : T('اقرأ البينيين واختر الحروف الصحيحة', 'Read the pinyin and choose the characters', '根据拼音选汉字'); }
      else if (dir === 'fwd') { prompt = '<div class="vc-zh zh" lang="zh">' + esc(w.zh) + '</div><div class="vc-py" lang="zh-Latn">' + esc(w.py) + '</div>' + sayBtn(w.zh); label = T('ما معنى هذه الكلمة؟', 'What does this word mean?', '这个词是什么意思？'); }
      else { prompt = '<div class="vc-mean">' + esc(mean(w)) + '</div>'; label = T('اختر الكلمة الصينية', 'Choose the Chinese word', '选择对应的中文'); }
      out.innerHTML = '<div class="vc-prog"><span class="num">' + N(i + 1) + ' / ' + N(pool.length) + '</span><div class="bar"><i style="width:' + (i / pool.length * 100) + '%"></i></div><span class="num">' + ic('check') + ' ' + N(score) + '</span></div>' +
        '<div class="card vc-q"><p class="muted">' + label + '</p><div class="vc-prompt">' + prompt + '</div><div class="vc-opts">' + o.map((x, k) => '<button type="button" class="opt vc-o" data-k="' + k + '"><span class="ol">' + 'ABCD'[k] + '</span><span>' + (dir === 'fwd' ? esc(mean(x)) : '<b class="zh" lang="zh">' + esc(x.zh) + '</b>' + (dir === 'rev' || (dir === 'listen' && !voice) ? '' : '')) + '</span></button>').join('') + '</div><div id="vcFb"></div></div>';
      bindSay(out);
      if (dir === 'listen' && voice) { say(w.zh); out.querySelector('#vcPlay').onclick = () => say(w.zh); out.querySelector('#vcSlow').onclick = () => say(w.zh, .55); }
      out.querySelectorAll('.vc-o').forEach(b => b.onclick = () => {
        const x = o[+b.dataset.k], ok = x === w;
        out.querySelectorAll('.vc-o').forEach((y, k) => { y.disabled = true; if (o[k] === w) y.classList.add('right'); });
        if (!ok) { b.classList.add('wrong'); wrong.push(w); } else score++;
        quizAnswer(w, ok);
        out.querySelector('#vcFb').innerHTML = '<div class="vc-fb ' + (ok ? 'ok' : 'no') + '"><b class="zh" lang="zh">' + esc(w.zh) + '</b> <span class="py">' + esc(w.py) + '</span> — ' + esc(mean(w)) + sayBtn(w.zh) + '</div><button type="button" class="btn" id="vcN">' + M().t('next') + '</button>';
        bindSay(out); if (dir !== 'listen' && voice) say(w.zh);
        out.querySelector('#vcN').onclick = () => { i++; draw(); }; out.querySelector('#vcN').focus();
      });
    }
    draw();
  }
  const listen = (out, list, base) => mcq(out, list, base, 'listen');
  const quiz = (out, list, base) => mcq(out, list, base, 'quiz');

  /* matching: five pairs a round, three rounds */
  function match(out, list, base) {
    const pool = sh(list.slice()).slice(0, 15); let round = 0, mistakes = 0; const t0 = Date.now();
    function draw() {
      const set = pool.slice(round * 5, round * 5 + 5);
      if (!set.length) {
        const sec = Math.round((Date.now() - t0) / 1000);
        out.innerHTML = '<div class="card empty">' + ic('award') + '<h2>' + T('أحسنت!', 'Well done!', '完成！') + '</h2><p class="num">' + N(pool.length) + T(' زوجًا · ', ' pairs · ', ' 对 · ') + N(mistakes) + T(' أخطاء · ', ' mistakes · ', ' 次错误 · ') + N(sec) + T(' ثانية', ' s', ' 秒') + '</p><div class="row" style="gap:8px;justify-content:center"><button type="button" class="btn" id="vcAgain">' + T('جولة أخرى', 'Another round', '再来一轮') + '</button><a class="btn ghost" href="' + base + 'm=home">' + T('اليوم', 'Today', '今日') + '</a></div></div>';
        out.querySelector('#vcAgain').onclick = () => match(out, list, base); return;
      }
      const L = sh(set.slice()), R = sh(set.slice()); let pick = null, left = set.length; const missed = new Set();
      out.innerHTML = '<div class="vc-prog"><span class="num">' + T('الجولة ', 'Round ', '第') + N(round + 1) + ' / ' + N(Math.ceil(pool.length / 5)) + '</span><div class="bar"><i style="width:' + (round / Math.ceil(pool.length / 5) * 100) + '%"></i></div></div>' +
        '<p class="muted">' + T('اختر كلمة صينية ثم معناها.', 'Choose a Chinese word, then its meaning.', '先选中文，再选释义。') + '</p><div class="vc-match"><div>' + L.map(w => '<button type="button" class="vc-m zh" lang="zh" data-z="' + esc(w.zh) + '">' + esc(w.zh) + '<small lang="zh-Latn">' + esc(w.py) + '</small></button>').join('') + '</div><div>' + R.map(w => '<button type="button" class="vc-m" data-m="' + esc(w.zh) + '">' + esc(mean(w)) + '</button>').join('') + '</div></div>';
      const btns = out.querySelectorAll('.vc-m');
      btns.forEach(b => b.onclick = () => {
        if (b.dataset.z != null) { btns.forEach(x => x.classList.remove('sel')); b.classList.add('sel'); pick = b; if (canSpeak()) say(b.dataset.z); return; }
        if (!pick) return;
        const w = set.find(x => x.zh === pick.dataset.z);
        if (b.dataset.m === pick.dataset.z) { pick.classList.add('done'); b.classList.add('done'); pick.disabled = b.disabled = true; if (!missed.has(w.zh)) quizAnswer(w, true); pick = null; if (--left === 0) setTimeout(() => { round++; draw(); }, 450); }
        else { mistakes++; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 500); if (!missed.has(w.zh)) { missed.add(w.zh); quizAnswer(w, false); } }
      });
    }
    draw();
  }

  /* every word: search, sound, examples, mark as hard */
  function browse(out, list) {
    out.innerHTML = '<div class="row" style="gap:8px;margin-bottom:12px"><input id="vcQ" type="search" placeholder="' + esc(T('ابحث بالعربية أو الإنجليزية أو الصينية أو البينيين…', 'Search in Arabic, English, Chinese or pinyin…', '用阿拉伯语、英语、中文或拼音搜索…')) + '" style="flex:1;min-width:200px"></div><div id="vcL"></div>';
    const L = out.querySelector('#vcL');
    const strip = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    function draw(q) {
      const k = strip(q || '');
      const items = k ? list.filter(w => [w.zh, w.py, w.ar, w.en].some(x => strip(x).includes(k))) : list;
      L.innerHTML = items.length ? '<div class="vc-list">' + items.slice(0, 400).map(w => { const r = rec(w), ex = (window.WORD_EX || {})[w.zh];
        return '<details class="vc-row card"><summary><b class="zh" lang="zh">' + esc(w.zh) + '</b><span class="vc-py" lang="zh-Latn">' + esc(w.py) + '</span><span class="vc-m1">' + esc(mean(w)) + '</span><span class="muted vc-m2">' + esc(other(w)) + '</span>' + (r && r.st >= 4 ? '<span class="pill ok">' + T('متقنة', 'Mastered', '已掌握') + '</span>' : r && r.st > 0 ? '<span class="pill">' + T('قيد التعلّم', 'Learning', '学习中') + '</span>' : '') + sayBtn(w.zh) + '</summary>' +
          '<div class="vc-det">' + (ex ? exHTML(ex) : '<p class="muted" style="font-size:13px">' + T('لا يوجد مثال لهذه الكلمة في أسئلة المنصة بعد.', 'No example for this word in the platform\'s questions yet.', '题库中暂无此词的例句。') + '</p>') +
          '<div class="row" style="gap:8px;margin-top:8px"><button type="button" class="btn ghost sm vc-hard" data-z="' + esc(w.zh) + '" aria-pressed="' + !!(r && r.hard) + '">' + ic('flag') + ' ' + (r && r.hard ? T('أزلها من الصعبة', 'Remove from hard words', '移出难词') : T('أضفها إلى الصعبة', 'Add to hard words', '加入难词')) + '</button>' + (r ? '<span class="muted num" style="font-size:12.5px">' + T('راجعتها ', 'reviewed ', '复习 ') + N(r.n) + T(' مرة · أخطأت ', ' times · missed ', ' 次 · 错 ') + N(r.w) + (r.due && r.st ? ' · ' + T('المراجعة القادمة ', 'next ', '下次 ') + new Date(r.due).toLocaleDateString(lg() === 'zh' ? 'zh-CN' : lg()) : '') + '</span>' : '') + '</div></div></details>'; }).join('') + '</div>' + (items.length > 400 ? '<p class="muted">' + T('اعرض نتائج أقل بالبحث.', 'Search to narrow the list.', '请搜索以缩小范围。') + '</p>' : '')
        : '<p class="muted">' + M().t('noData') + '</p>';
      bindSay(L); bindEx(L);
      L.querySelectorAll('.vc-hard').forEach(b => b.onclick = () => { const w = list.find(x => x.zh === b.dataset.z); const h = toggleHard(w); b.setAttribute('aria-pressed', !!h); b.innerHTML = ic('flag') + ' ' + (h ? T('أزلها من الصعبة', 'Remove from hard words', '移出难词') : T('أضفها إلى الصعبة', 'Add to hard words', '加入难词')); });
    }
    out.querySelector('#vcQ').oninput = e => draw(e.target.value.trim());
    draw('');
  }

  window.MEEP_VOCAB = Object.assign(VAPI, { words, grade, counts: () => counts(words()), due: () => counts(words()).due });
  window.MEEP_VIEWS = Object.assign(window.MEEP_VIEWS || {}, { words: vWords });
})();
