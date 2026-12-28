/* ==========================================================================
   Study assistant — side panel on computers, bottom sheet on phones.
   1) Quick answers from the academy's own content: lessons, formulas, worked examples,
      common mistakes, the question bank and the Chinese glossary. Instant, free, offline.
   2) Optional on-device AI (open model run in the browser with WebGPU). Never downloaded
      unless the student asks for it and confirms the size.
   3) Cloud hook for later: if MEEP_CONFIG.assistantEndpoint is set (a server function the
      platform runs, holding any key on the server), free-form questions go there with the
      student's sign-in token. Empty by default: no cost, no key in the page.
   ========================================================================== */
(function () {
  'use strict';
  const WEBLLM_URL = 'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.87/+esm';
  /* open models that run in the browser. Sizes are close estimates of the download; memory is what the library states. */
  const MODELS = [{ k: 'lite', id: 'Qwen2.5-0.5B-Instruct-q4', gb: '0.3', mem: 1 }, { k: 'full', id: 'Qwen2.5-1.5B-Instruct-q4', gb: '0.9', mem: 1.7 }];
  const CFG = window.MEEP_CONFIG || window.MEEF_CONFIG || {};
  const M = () => window.MEEP;
  const lang = () => (M() && M().prefs().lang) || document.documentElement.lang || 'ar';
  const tx = (ar, en, zh) => ({ ar, en, zh })[lang()] || en;
  const ic = n => window.ICO ? ICO(n) : '';
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const norm = s => String(s || '').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const L8 = 'ABCDEFGH';

  let ctx = null;            // { kind: 'q', q, sel } | { kind: 'lesson', l }
  let engine = null, loading = false, mode = 'quick', history = [];

  /* ------------------------------------------------------------- panel */
  function build() {
    if (document.getElementById('asst')) return;
    const box = document.createElement('aside');
    box.id = 'asst'; box.className = 'asst'; box.hidden = true;
    box.setAttribute('aria-label', tx('المساعد الدراسي', 'Study assistant', '学习助手'));
    box.innerHTML = `
      <header class="asst-h"><span class="asst-t">${ic('chat')} <b>${tx('المساعد الدراسي', 'Study assistant', '学习助手')}</b></span>
        <div class="seg asst-mode" role="group"><button type="button" data-m="quick" class="on">${tx('من محتوى المنصة', 'From the academy', '平台内容')}</button><button type="button" data-m="ai">${tx('ذكاء اصطناعي', 'AI', 'AI')}</button></div>
        <button type="button" class="asst-x" aria-label="${tx('إغلاق', 'Close', '关闭')}">${ic('x')}</button></header>
      <div class="asst-ctx"></div>
      <div class="asst-log" aria-live="polite"></div>
      <div class="asst-chips"></div>
      <form class="asst-in"><input autocomplete="off" aria-label="${tx('سؤالك', 'Your question', '你的问题')}" placeholder="${tx('اكتب سؤالك… مثال: قانون نيوتن الثاني', 'Ask… e.g. Newton’s second law', '输入问题… 例如：牛顿第二定律')}"><button class="btn sm" aria-label="${tx('أرسل', 'Send', '发送')}">${ic('arrow')}</button></form>`;
    document.body.appendChild(box);
    box.querySelector('.asst-x').onclick = () => toggle(false);
    box.querySelector('form').onsubmit = e => { e.preventDefault(); const i = box.querySelector('input'); const v = i.value.trim(); if (!v) return; i.value = ''; ask(v); };
    box.querySelectorAll('.asst-mode button').forEach(b => b.onclick = () => setMode(b.dataset.m));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) toggle(false); });
    greet();
  }
  function isOpen() { const b = document.getElementById('asst'); return !!(b && !b.hidden); }
  function toggle(open) {
    build();
    const box = document.getElementById('asst');
    if (open == null) open = box.hidden;
    box.hidden = !open;
    document.documentElement.classList.toggle('asst-open', open);
    const btn = document.getElementById('asstBtn'); if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && matchMedia('(min-width: 900px)').matches) setTimeout(() => box.querySelector('input').focus(), 50);
  }
  function log() { return document.querySelector('#asst .asst-log'); }
  function say(html, who) {
    const d = document.createElement('div'); d.className = 'asst-msg ' + (who || 'bot'); d.innerHTML = html;
    log().appendChild(d); log().scrollTop = log().scrollHeight; return d;
  }
  function chips(list) {
    const c = document.querySelector('#asst .asst-chips'); c.innerHTML = '';
    list.forEach(([label, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pill'; b.textContent = label; b.onclick = fn; c.appendChild(b); });
  }
  function setCtxBar() {
    const bar = document.querySelector('#asst .asst-ctx');
    if (!ctx) { bar.innerHTML = ''; return; }
    const title = ctx.kind === 'q' ? tx('السؤال', 'Question', '题目') + ' ' + esc(ctx.q.id) : esc(M().L(ctx.l.title));
    bar.innerHTML = '<span>' + ic(ctx.kind === 'q' ? 'help' : 'book') + ' ' + title + '</span><button class="pill" type="button" aria-label="' + tx('إلغاء السياق', 'Clear context', '清除') + '">' + ic('x') + '</button>';
    bar.querySelector('button').onclick = () => { ctx = null; setCtxBar(); defaultChips(); };
  }
  function greet() {
    say(tx('اسألني عن أي درس أو قانون أو مصطلح صيني، أو افتح أي سؤال واضغط «اسأل المساعد» لتحصل على شرح مبسّط أو القانون المستخدم أو سبب خطأ إجابتك.',
      'Ask about any lesson, law or Chinese term — or open a question and press “Ask the assistant” for a simple explanation, the law used, or why your answer was wrong.',
      '可以问我任何课程、公式或中文术语；也可以在题目里点“问助手”，获取简明讲解、所用公式或错因分析。'));
    defaultChips();
  }
  function defaultChips() {
    chips([[tx('صوّر سؤالًا أو ارفعه', 'Photograph or upload a question', '拍照或上传题目'), toScan], [tx('ماذا أراجع اليوم؟', 'What should I review today?', '今天复习什么？'), () => ask(tx('ماذا أراجع؟', 'What should I review?', '我该复习什么？'))],
      [tx('قانون نيوتن الثاني', 'Newton’s second law', '牛顿第二定律'), () => ask(tx('قانون نيوتن', 'Newton law', '牛顿'))],
      [tx('ترجم: 速度', 'Translate: 速度', '翻译：速度'), () => ask('速度')]]);
  }

  /* -------------------------------------------------------- entry points */
  function openFor(q, sel) {
    ctx = { kind: 'q', q, sel: sel == null ? null : sel }; toggle(true); setCtxBar();
    say(tx('ماذا تريد في هذا السؤال؟', 'What would you like for this question?', '这道题需要什么帮助？'));
    qChips();
  }
  function openForLesson(lid) {
    const l = M().CUR.lessonById[lid]; if (!l) return;
    ctx = { kind: 'lesson', l }; toggle(true); setCtxBar();
    say(tx('أنا معك في درس «', 'I’m with you on “', '我们来学习“') + esc(M().L(l.title)) + tx('». ماذا تحتاج؟', '”. What do you need?', '”。需要什么？'));
    lChips();
  }
  const C = () => ctx && ctx.kind === 'q' ? (window.LESSONS || {})[ctx.q.l] || {} : ctx && ctx.kind === 'lesson' ? (window.LESSONS || {})[ctx.l.id] || {} : {};
  const lessonOfCtx = () => ctx && (ctx.kind === 'q' ? M().CUR.lessonById[ctx.q.l] : ctx.l);
  const rctx = l => l && l.s === 'chinese' ? 'none' : (l && l.ctx) || ({ math: 'math', physics: 'phys', chemistry: 'chem' })[l && l.s] || 'math';
  /* the buttons of the open question live in js/tutor.js and load with the first use */
  const tutor = () => CSCA.need({ ch: ['tutor'] }).then(() => window.MEEP_TUTOR);
  function kit() { const c = ctx; return { q: c.q, sel: () => c.sel, st: c.st || (c.st = {}), say, chips, home: qChips }; }
  function qChips() {
    const c = ctx, wait = say('<span class="asst-typing">…</span>');
    tutor().then(t => { wait.remove(); if (ctx !== c) return; chips(t.buttons(kit()).concat([[tx('صوّر سؤالًا أو ارفعه', 'Photograph or upload a question', '拍照或上传题目'), toScan]])); })
      .catch(() => { wait.innerHTML = tx('تعذّر تحميل المدرّس. تحقّق من الاتصال.', 'Could not load the tutor. Check your connection.', '加载失败，请检查网络。'); });
  }
  const toScan = () => { toggle(false); location.hash = '#/scan'; };
  function lChips() {
    chips([[tx('اشرح لي ببساطة', 'Explain simply', '简单讲解'), simple], [tx('أعطني مثالًا', 'Give me an example', '举个例子'), example], [tx('ما القوانين؟', 'Which laws?', '有哪些公式？'), law],
      [tx('الأخطاء الشائعة', 'Common mistakes', '常见错误'), trap], [tx('أعطني سؤالًا', 'Give me a question', '出一道题'), similar],
      [tx('اشرح بالصينية', 'Explain in Chinese', '用中文讲解'), () => inLang('zh')], [tx('اشرح بالعربية', 'Explain in Arabic', '用阿拉伯语讲解'), () => inLang('ar')]]);
  }

  /* ---------------------------------------------------- answers from content */
  const steps = (q, lg) => String((q.e && (q.e[lg || lang()] || q.e.en)) || '').split('\n').filter(Boolean);
  const R = (s, l) => M().R(s, rctx(l));
  function simple() {
    const l = lessonOfCtx(), c = C(); if (!l) return;
    let h = '';
    if (c.lead) h += '<p>' + R(M().L(c.lead), l) + '</p>';
    const ki = c.ki ? (c.ki[lang()] || c.ki.en || []) : [];
    if (ctx.kind === 'q') {
      const q = ctx.q, s = steps(q);
      const sec = q.k && c.sec ? c.sec.find(z => z.k === q.k) : null;
      if (sec) h += '<p><b>' + tx('الفكرة:', 'Key idea:', '思路：') + '</b> ' + R(M().L(sec.t), l) + '</p>';
      else if (ki[0]) h += '<p><b>' + tx('الفكرة:', 'Key idea:', '思路：') + '</b> ' + R(ki[0], l) + '</p>';
      h += '<ol>' + s.map(x => '<li>' + R(x, l) + '</li>').join('') + '</ol><p>' + tx('الإجابة: ', 'Answer: ', '答案：') + '<b>' + L8[q.a] + '</b></p>';
    } else if (ki.length) h += '<ul>' + ki.slice(0, 4).map(k => '<li>' + R(k, l) + '</li>').join('') + '</ul>';
    if (c.tip) h += '<p class="muted">' + ic('bulb') + ' ' + R(M().L(c.tip), l) + '</p>';
    say(h || tx('لا يوجد شرح مختصر لهذا الدرس بعد.', 'No short explanation for this lesson yet.', '本课暂无简要讲解。'));
  }
  function example() {
    const l = lessonOfCtx(), c = C(); if (!l) return;
    const ex = Array.isArray(c.ex) ? c.ex : c.ex ? [c.ex] : [];
    if (!ex.length) {
      const q = (M().BANK || []).find(x => x.l === l.id && x.d === 1 && (!ctx.q || x.id !== ctx.q.id));
      if (q) return say('<b>' + tx('مثال محلول من بنك الأسئلة:', 'A solved example from the bank:', '题库中的例题：') + '</b><p>' + R(M().L(q.q), l) + '</p><ol>' + steps(q).map(x => '<li>' + R(x, l) + '</li>').join('') + '</ol>');
      return say(tx('لا يوجد مثال محلول لهذا الدرس بعد.', 'No worked example for this lesson yet.', '本课暂无例题。'));
    }
    const e = ex[Math.floor(Math.random() * ex.length)];
    say('<b>' + tx('مثال محلول', 'Worked example', '例题') + '</b><p>' + R(M().L(e.q), l) + '</p><div class="asst-sol">' + String(M().L(e.s) || '').split('\n').filter(Boolean).map(x => '<p>' + R(x, l) + '</p>').join('') + '</div>');
  }
  function law() {
    const l = lessonOfCtx(), c = C(); if (!l) return;
    if (!c.f || !c.f.length) return say(tx('لا توجد قوانين مسجّلة لهذا الدرس.', 'No formulas recorded for this lesson.', '本课没有公式。'));
    let list = c.f;
    if (ctx.kind === 'q') { // formulas whose symbols appear in the solution come first
      const sol = steps(ctx.q, 'en').join(' ').toLowerCase();
      const score = f => (f.m.match(/[A-Za-z]+/g) || []).filter(t => t.length < 4 && sol.includes(t.toLowerCase())).length;
      list = c.f.slice().sort((a, b) => score(b) - score(a));
    }
    say('<b>' + esc(M().L(l.title)) + '</b><div class="asst-f">' + list.map(f => '<div>' + MathR.renderMath(f.m, { lang: lang(), ctx: rctx(l) }) + (f.l ? ' <small class="muted">' + esc(M().L(f.l)) + '</small>' : '') + '</div>').join('') + '</div>');
  }
  function trap() {
    const l = lessonOfCtx(), c = C(); if (!l) return;
    say(c.trap ? ic('alert') + ' ' + R(M().L(c.trap), l) : tx('لا توجد أخطاء شائعة مسجّلة لهذا الدرس.', 'No common mistakes recorded for this lesson.', '本课暂无常见错误。'));
  }
  function whyWrong() {
    const q = ctx.q, l = lessonOfCtx(), c = C(), sel = ctx.sel;
    if (sel == null) return say(tx('أجب عن السؤال أولًا، ثم اسألني لماذا كانت إجابتك خاطئة.', 'Answer the question first, then ask me why your answer was wrong.', '请先作答，再问我错在哪里。'));
    if (sel === q.a) return say(ic('check') + ' ' + tx('إجابتك صحيحة: ', 'Your answer is correct: ', '你答对了：') + '<b>' + L8[q.a] + '</b>.');
    let h = '<p>' + tx('اخترت ', 'You chose ', '你选了 ') + '<b>' + L8[sel] + '</b> (' + R(M().L(q.o[sel]), l) + ')' + tx('، والإجابة الصحيحة ', '; the correct answer is ', '，正确答案是 ') + '<b>' + L8[q.a] + '</b> (' + R(M().L(q.o[q.a]), l) + ').</p>';
    h += '<ol>' + steps(q).map(x => '<li>' + R(x, l) + '</li>').join('') + '</ol>';
    if (c.trap) h += '<p>' + ic('alert') + ' <b>' + tx('خطأ شائع في هذا الدرس:', 'A common mistake in this lesson:', '本课常见错误：') + '</b> ' + R(M().L(c.trap), l) + '</p>';
    const E = window.MEEP_ENGINE; if (E && E.nbList({}).some(x => x.id === q.id)) h += '<p class="muted">' + ic('notebook') + ' ' + tx('حُفظ في دفتر الأخطاء وسيعود إليك للمراجعة.', 'Saved to your mistake notebook for review.', '已存入错题本，稍后复习。') + '</p>';
    say(h);
  }
  function similar() {
    const l = lessonOfCtx(); if (!l) return;
    const d = ctx.kind === 'q' ? ctx.q.d : 2, D = M().data() || { ans: {} };
    let pool = M().BANK.filter(x => x.l === l.id && (!ctx.q || x.id !== ctx.q.id));
    const same = pool.filter(x => x.d === d && !D.ans[x.id]); if (same.length) pool = same;
    const x = pool[Math.floor(Math.random() * pool.length)];
    if (!x) return say(tx('لا توجد أسئلة أخرى في هذا الدرس.', 'No other questions in this lesson.', '本课没有其他题目。'));
    const d2 = say('<b>' + tx('سؤال مشابه', 'Similar question', '类似题') + '</b>');
    const card = M().questionCard(x, { num: '?' }); card.classList.add('in-asst'); d2.appendChild(card); log().scrollTop = log().scrollHeight;
  }
  function inLang(lg) {
    const l = lessonOfCtx(), ctxR = rctx(l);
    const r = s => MathR.renderText(s, { lang: lg, ctx: ctxR });
    const dir = lg === 'ar' ? 'rtl' : 'ltr', attrs = ' dir="' + dir + '" lang="' + lg + '"' + (lg === 'zh' ? ' class="zh"' : '');
    if (ctx.kind === 'q') { const q = ctx.q; return say('<div' + attrs + '><p>' + r(q.q[lg] || q.q.en) + '</p><ol>' + steps(q, lg).map(x => '<li>' + r(x) + '</li>').join('') + '</ol></div>'); }
    const c = C(), ki = c.ki ? (c.ki[lg] || c.ki.en || []) : [];
    say('<div' + attrs + '>' + (c.lead ? '<p>' + r(c.lead[lg] || c.lead.en) + '</p>' : '') + '<ul>' + ki.slice(0, 5).map(k => '<li>' + r(k) + '</li>').join('') + '</ul></div>');
  }

  /* ------------------------------------------------------- quick search */
  function quick(text) {
    const t = norm(text);
    if (/راجع|اراجع|ضعيف|review|weak|复习|薄弱/.test(t)) {
      const E = window.MEEP_ENGINE, subs = window.MEEP_UI ? MEEP_UI.mySubjects() : ['math'];
      const recs = E ? E.recommendations(subs) : [];
      if (!recs.length) return say(tx('حلّ بعض الأسئلة أولًا لأعرف ما تحتاجه.', 'Answer a few questions first so I can see what you need.', '先做几道题吧。') + ' <a href="#/adaptive">' + tx('ابدأ التدريب الذكي', 'Start smart practice', '开始智能练习') + '</a>');
      return say('<ul>' + recs.map(r => '<li><a href="' + r.href + '">' + esc(r.text) + '</a><br><small class="muted">' + esc(r.why) + '</small></li>').join('') + '</ul>');
    }
    const Z = window.ZH;
    if (Z) {
      const hit = Z.words.filter(w => text.includes(w[0]) || (t.length > 2 && (norm(w[3]).includes(t) || w[2].toLowerCase() === t))).slice(0, 4);
      const idm = Z.idioms.filter(w => text.includes(w[0])).slice(0, 2);
      if (hit.length || idm.length) return say(hit.concat(idm).map(w => '<span class="zh" style="font-size:20px">' + w[0] + '</span> <span class="py">' + w[1] + '</span> — ' + esc(lang() === 'ar' ? w[3] : w[2])).join('<br>'));
    }
    const words = t.replace(/[؟?.,!]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !/^(?:ماذا|كيف|متى|اين|لماذا|هل|على|الى|عن|the|what|how|why|for|and|are)$/.test(w));
    const scored = Object.values(M().CUR.lessonById).map(l => {
      const hay = norm([l.title.ar, l.title.en, l.title.zh, l.kw || ''].join(' '));
      return { l, s: words.reduce((a, w) => a + (hay.includes(w) ? (w.length > 3 ? 2 : 1) : 0), 0) };
    }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
    if (scored.length) {
      const top = scored[0].l, c = (window.LESSONS || {})[top.id];
      if (c && c.f) say('<b><a href="#/lesson/' + top.id + '">' + esc(M().L(top.title)) + '</a></b><div class="asst-f">' + c.f.map(f => '<div>' + MathR.renderMath(f.m, { lang: lang(), ctx: rctx(top) }) + (f.l ? ' <small class="muted">' + esc(M().L(f.l)) + '</small>' : '') + '</div>').join('') + '</div>');
      else say('<a href="#/lesson/' + top.id + '">' + esc(M().L(top.title)) + '</a>');
      if (scored.length > 1) say(tx('دروس قريبة:', 'Related lessons:', '相关课程：') + ' ' + scored.slice(1, 4).map(x => '<a href="#/lesson/' + x.l.id + '">' + esc(M().L(x.l.title)) + '</a>').join(' · '));
      return;
    }
    say(tx('لم أجد شيئًا مطابقًا في محتوى المنصة. جرّب كلمة مثل «تسارع» أو «مول» أو «قطع مكافئ»، أو كلمة صينية.', 'Nothing in the academy matched. Try a word like “acceleration”, “mole”, “parabola”, or a Chinese word.', '平台内容中没有找到。试试“加速度”“摩尔”“抛物线”或中文词。'));
  }

  /* ---------------------------------------------------------- AI (optional) */
  function setMode(m) {
    const mark = k => document.querySelectorAll('#asst .asst-mode button').forEach(b => b.classList.toggle('on', b.dataset.m === k));
    if (m === 'quick') { mode = 'quick'; mark('quick'); say(tx('أجيب الآن من محتوى المنصة فقط.', 'Answering from the academy’s content only.', '现在只用平台内容回答。')); return ctx && ctx.kind === 'q' ? qChips() : ctx ? lChips() : defaultChips(); }
    if (CFG.assistantEndpoint) { mode = 'ai'; mark('ai'); return say(tx('الذكاء الاصطناعي مفعّل. اسألني بحرية — قد يخطئ، فاعتمد الحل الرسمي.', 'AI is on. Ask freely — it can be wrong; trust the official solution.', 'AI 已开启。可能出错，请以官方解析为准。')); }
    if (!navigator.gpu) { mark('quick'); return say(tx('متصفحك لا يدعم تشغيل الذكاء الاصطناعي على الجهاز (WebGPU). الإجابات من محتوى المنصة تعمل دائمًا.', 'Your browser cannot run on-device AI (WebGPU). Answers from the academy’s content always work.', '你的浏览器不支持本机 AI (WebGPU)。平台内容回答始终可用。')); }
    if (engine) { mode = 'ai'; mark('ai'); return say(tx('الذكاء الاصطناعي جاهز.', 'AI ready.', 'AI 已就绪。')); }
    mark('quick');
    const small = (navigator.deviceMemory || 8) < 8 || matchMedia('(max-width: 860px)').matches, rec = small ? 'lite' : 'full';
    const d = say(tx('الإجابات من محتوى المنصة تكفي لأغلب الأسئلة وتعمل على كل جهاز. إن أردت حوارًا حرًا، يمكن تنزيل نموذج مفتوح المصدر (Qwen 2.5) مرة واحدة ليعمل على جهازك مجانًا. لا تُرسل أسئلتك إلى أي خادم، ولا يُنزَّل شيء إلا إذا وافقت. يُفضّل Wi-Fi.', 'Answers from the academy’s content cover most questions and work on every device. For free conversation you can download an open model (Qwen 2.5) once; it runs free on your device. Your questions are not sent to any server, and nothing downloads unless you agree. Wi-Fi recommended.', '平台内容回答适用于所有设备，足以应对大多数问题。如需自由对话，可一次性下载开源模型 (Qwen 2.5) 在本机免费运行。问题不会发送到服务器，未经同意不会下载。建议使用 Wi-Fi。') +
      '<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap">' + MODELS.map(m => '<button class="btn sm' + (m.k === rec ? '' : ' ghost') + '" type="button" data-ok="' + m.k + '">' + (m.k === 'lite' ? tx('الخفيف', 'Light', '轻量') : tx('الأدق', 'Stronger', '更强')) + ' · ' + tx('نحو ', 'about ', '约 ') + '<span dir="ltr">' + m.gb + ' GB</span></button>').join('') + '<button class="btn ghost sm" type="button" data-no>' + tx('لا، شكرًا', 'No thanks', '不用了') + '</button></div><p class="muted" style="font-size:12px;margin-top:6px">' + tx('المناسب لجهازك هو الزر المملوء. النموذج الخفيف أسرع وأقل دقة.', 'The filled button suits your device. The light model is faster and less accurate.', '实心按钮适合你的设备。轻量模型更快但精度较低。') + '</p>');
    d.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => { d.querySelector('.row').remove(); loadAI(MODELS.find(m => m.k === b.dataset.ok)); });
    d.querySelector('[data-no]').onclick = () => d.querySelector('.row').remove();
  }
  async function loadAI(m) {
    if (loading) return; loading = true;
    const p = say(tx('جارٍ تحميل النموذج…', 'Loading model…', '正在加载模型…') + ' <span class="asst-pct num">0%</span><div class="bar"><i style="width:0%"></i></div>');
    try {
      const webllm = await import(WEBLLM_URL);
      const f16 = await navigator.gpu.requestAdapter().then(a => !!a && a.features.has('shader-f16')); engine = await webllm.CreateMLCEngine(m.id + (f16 ? 'f16' : 'f32') + '_1-MLC', { initProgressCallback: r => { const pct = Math.round((r.progress || 0) * 100); p.querySelector('.asst-pct').textContent = pct + '%'; p.querySelector('i').style.width = pct + '%'; } });
      mode = 'ai'; document.querySelectorAll('#asst .asst-mode button').forEach(b => b.classList.toggle('on', b.dataset.m === 'ai'));
      p.innerHTML = tx('الذكاء الاصطناعي جاهز على جهازك.', 'On-device AI ready.', '本机 AI 已就绪。');
      if (ctx && ctx.kind === 'q') qChips();
    } catch (e) {
      p.innerHTML = tx('تعذّر تحميل النموذج (ذاكرة الجهاز أو الاتصال). الإجابات من محتوى المنصة ما زالت تعمل.', 'Could not load the model (memory or network). Answers from the academy still work.', '模型加载失败，平台内容回答仍可用。') + '<br><small class="muted">' + esc(e && e.message) + '</small>';
    }
    loading = false;
  }
  function systemPrompt() {
    const Ln = { ar: 'Arabic', en: 'English', zh: 'Simplified Chinese' }[lang()];
    let s = 'You are a tutor at the Middle East Academy helping a student prepare for the CSCA exam (mathematics, physics, chemistry, Chinese). Always answer in ' + Ln + '. Be short, clear and step by step. Write formulas in plain text. If unsure, say so and point to the related lesson. Do not invent exam facts.';
    if (ctx && ctx.kind === 'q') {
      const q = ctx.q, Lt = x => typeof x === 'string' ? x : (x.en || x.zh || x.ar);
      s += '\n\nQuestion:\n' + Lt(q.q) + '\nOptions: ' + q.o.map((o, i) => L8[i] + ') ' + Lt(o)).join('  ') + '\nCorrect answer: ' + L8[q.a] + (ctx.sel != null ? '\nStudent chose: ' + L8[ctx.sel] : '') + '\nOfficial explanation: ' + Lt(q.e) + '\nUse the official explanation; never contradict it.';
    } else if (ctx && ctx.kind === 'lesson') {
      const c = (window.LESSONS || {})[ctx.l.id] || {};
      s += '\n\nCurrent lesson: ' + ctx.l.title.en + '. Key ideas: ' + ((c.ki && c.ki.en) || []).join(' | ');
    }
    if (notes) s += '\n\nReviewed notes of the academy (your only source of facts; if they do not answer the question, say so):\n' + notes;
    return s.replace(/\$|\\u\{|\\ce\{|\\frac|\\/g, '');
  }
  /* the reviewed notes the model must stay with */
  let notes = '';
  async function prepare(text) { notes = ''; try { const t = await tutor(), q = ctx && ctx.kind === 'q' ? ctx.q : null; if (q) await t.ready(q); await CSCA.deep().catch(() => { }); notes = t.notes(q, q ? [] : await t.near(text)); } catch (e) { } }
  /* a service outside the device gets nothing before the student agrees */
  function agree() {
    try { if (localStorage.getItem('meep:aiOk')) return Promise.resolve(true); } catch (e) { }
    return new Promise(ok => { const d = say(tx('لإجابة هذا السؤال يُرسل نصه إلى خادم المنصة ثم إلى خدمة ذكاء اصطناعي خارجية. لا تكتب معلومات شخصية. هل توافق؟', 'To answer, the text of your question is sent to the platform’s server and on to an outside AI service. Do not write personal details. Do you agree?', '为回答问题，题目文本将发送到平台服务器及外部 AI 服务。请勿填写个人信息。是否同意？') + '<div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" type="button" data-y>' + tx('أوافق', 'I agree', '同意') + '</button><button class="btn ghost sm" type="button" data-n>' + tx('لا، أجب من المنصة', 'No, use the academy’s content', '不，用平台内容回答') + '</button></div>');
      d.querySelector('[data-y]').onclick = () => { try { localStorage.setItem('meep:aiOk', '1'); } catch (e) { } d.querySelector('.row').remove(); ok(true); }; d.querySelector('[data-n]').onclick = () => { d.querySelector('.row').remove(); ok(false); }; });
  }
  async function cloudAsk(text) {
    const out = say('<span class="asst-typing">…</span>');
    history.push({ role: 'user', content: text });
    try {
      let token = '';
      if (window.MEEP_ACADEMY && MEEP_ACADEMY.client) { const sb = await MEEP_ACADEMY.client(); if (sb) { const r = await sb.auth.getSession(); token = ((r.data || {}).session || {}).access_token || ''; } }
      const res = await fetch(CFG.assistantEndpoint, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}), body: JSON.stringify({ lang: lang(), system: systemPrompt(), messages: history.slice(-6) }) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const j = await res.json(); const a = String(j.answer || j.text || '');
      history.push({ role: 'assistant', content: a });
      out.innerHTML = esc(a).replace(/\n/g, '<br>') + '<div class="muted" style="font-size:11px;margin-top:4px">' + tx('إجابة ذكاء اصطناعي — قد تخطئ؛ اعتمد الحل الرسمي.', 'AI answer — may be wrong; trust the official solution.', 'AI 回答，可能出错。') + '</div>';
    } catch (e) { out.innerHTML = tx('تعذّر الوصول إلى خدمة الذكاء الاصطناعي الآن.', 'The AI service cannot be reached right now.', '暂时无法连接 AI 服务。'); quick(text); }
  }
  async function aiAsk(text) {
    const out = say('<span class="asst-typing">…</span>');
    history.push({ role: 'user', content: text });
    const msgs = [{ role: 'system', content: systemPrompt() }].concat(history.slice(-6));
    let acc = '';
    try {
      const stream = await engine.chat.completions.create({ messages: msgs, stream: true, temperature: 0.4, max_tokens: 600 });
      for await (const ch of stream) { acc += (ch.choices[0] && ch.choices[0].delta && ch.choices[0].delta.content) || ''; out.innerHTML = esc(acc).replace(/\n/g, '<br>'); log().scrollTop = log().scrollHeight; }
      history.push({ role: 'assistant', content: acc });
      out.insertAdjacentHTML('beforeend', '<div class="muted" style="font-size:11px;margin-top:4px">' + tx('ذكاء اصطناعي على جهازك — قد يخطئ؛ اعتمد الحل الرسمي.', 'On-device AI — may be wrong; trust the official solution.', '本机 AI，可能出错，以官方解析为准。') + '</div>');
    } catch (e) { out.textContent = String(e && e.message); }
  }
  function ask(text) {
    build(); say(esc(text), 'me');
    if (mode === 'ai' && CFG.assistantEndpoint) return agree().then(ok => ok ? prepare(text).then(() => cloudAsk(text)) : answer(text));
    if (mode === 'ai' && engine) return prepare(text).then(() => aiAsk(text));
    answer(text);
  }
  /* the open question first, then a calculation or the closest idea of the syllabus, then the lesson titles */
  async function answer(text) {
    if (/راجع|اراجع|review|复习/.test(norm(text)) && !(ctx && ctx.kind === 'q')) return quick(text);
    const Z = window.ZH; if (/^[\u4e00-\u9fff]{1,6}$/.test(text.trim()) && Z && Z.words.some(w => w[0] === text.trim())) return quick(text);
    try { const t = await tutor(); if (ctx && ctx.kind === 'q' && t.intent(text, kit())) return; if (await t.free(text, say)) return; } catch (e) { /* no connection: the lessons already on the device */ }
    quick(text);
  }
  function unmount() { const e = document.getElementById('asst'); if (e) e.remove(); document.documentElement.classList.remove('asst-open'); ctx = null; }
  window.Assistant = { openFor, openForLesson, toggle, isOpen, mount: () => { }, unmount, ask };
})();
