/* CSCA Academy — what every answered question offers: smart board, concept card, question studio.
   Small part that loads with the app; each panel's code is fetched only when it is opened. */
(function () {
  'use strict';
  const M = () => window.MEEP, FD = window.MEEP_FOUNDER, ic = n => window.ICO ? ICO(n) : '';
  const lg = () => M().prefs().lang || 'ar', T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e;
  const PANELS = [
    ['board', 'pen', () => T('السبورة الذكية', 'Smart Board', '智能白板'), ['board']],
    ['card', 'network', () => T('بطاقة الفكرة', 'Concept card', '考点卡片'), ['concepts']],
    ['studio', 'shuffle', () => FD.sec('studio', lg()), ['concepts', 'studio']],
    ['zh', 'hanzi', () => T('اقرأه بالصينية', 'Read it in Chinese', '中文阅读'), ['zhread'], q => q.q && q.q.zh]
  ];
  window.MEEP_QXP = window.MEEP_QXP || {}; // panels register here: name → fn(box, q, card)
  /* two hints before the answer: how to recognise the idea, then the law. They load with the first tap. */
  window.MEEP_HINTS = function (card, q, foot) {
    if (!window.CSCA || !CSCA.M.chunks.idea) return; const w = document.createElement('div'); w.className = 'hints no-print';
    w.innerHTML = '<button type="button" class="hint-b" data-h="1">' + ic('bulb') + T('تلميح ١', 'Hint 1', '提示 1') + '</button><button type="button" class="hint-b" data-h="2">' + ic('sigma') + T('تلميح ٢', 'Hint 2', '提示 2') + '</button><div class="hint-o" aria-live="polite"></div>';
    foot.appendChild(w); const out = w.querySelector('.hint-o');
    w.querySelectorAll('.hint-b').forEach(b => b.onclick = () => { const k = b.dataset.h; card._hint = Math.max(card._hint || 0, +k); if (out.querySelector('[data-k="' + k + '"]')) { out.querySelector('[data-k="' + k + '"]').remove(); return; }
      b.disabled = true; idea().then(I => I.load(q).then(() => { b.disabled = false; if (!w.isConnected || out.querySelector('[data-k="' + k + '"]')) return; const c = I.conceptOf(q), d = document.createElement('div'); d.dataset.k = k; d.className = 'hint'; const R = s => M().R(s, q.s === 'chinese' ? 'none' : M().ctxOf(q));
        d.innerHTML = '<b>' + (k === '1' ? T('كيف تتعرّف على الفكرة', 'How to recognise the idea', '如何识别考点') : q.s === 'chinese' ? T('القاعدة', 'The rule', '规则') : T('القانون الذي تحتاجه', 'The law you need', '所需公式')) + '</b>' + (k === '1' ? '<p>' + (c && I.fits(I.info(q), c) ? R(M().L(c.r)) : T('اقرأ المطلوب أولًا، ثم اكتب المعطيات بوحداتها.', 'Read what is asked first, then list the givens with their units.', '先看所求，再列出已知量和单位。')) + '</p>' : I.lawHTML(q, I.info(q), c) + '<p>' + R(I.reason(q, I.info(q), c).slice(-1)[0] || '') + '</p>');
        if (k === '1') out.prepend(d); else out.appendChild(d); })).catch(() => { b.disabled = false; M().toast(T('تعذّر التحميل. تحقّق من الاتصال.', 'Could not load. Check your connection.', '加载失败，请检查网络。')); }); });
  };
  const idea = () => CSCA.need({ ch: ['idea'] }).then(() => MEEP_IDEA);
  /* the full solution replaces the short one as soon as its file arrives; a review list opens it on request */
  function deep(card, q, foot, o) {
    if (!CSCA.M.chunks.idea) return; const sol = foot.querySelector('.sol'); if (!sol) return;
    const run = () => idea().then(I => I.load(q).then(() => { if (!sol.isConnected) return; const link = sol.querySelector('.idea-link'), w = document.createElement('div'); w.innerHTML = I.solution(q, { pick: o.review ? o.review.sel : card._sel }); const n = w.firstChild; I.wire(n, q); if (link) n.appendChild(link); sol.replaceWith(n); if (o.bare) return; const d = document.createElement('div'); d.className = 'dna-w'; n.after(d); if (o.wrong) I.repair(q, d); I.dna(q, d, { used: o.chain }); })).catch(e => { console.error(e); });
    if (!o.review) return run(); const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost sm no-print'; b.innerHTML = ic('steps') + ' ' + T('الشرح المفصّل وتدريب الفكرة', 'Full explanation and idea practice', '详细解析与考点练习'); b.onclick = () => { b.remove(); run(); }; sol.appendChild(b);
  }
  window.MEEP_QX = function (card, q, foot, o) {
    if (!foot || !window.CSCA) return; o = o || {}; deep(card, q, foot, o); if (o.bare) return;
    const list = PANELS.filter(p => p[3].every(c => CSCA.M.chunks[c]) && (!p[4] || p[4](q))); if (!list.length) return;
    const w = document.createElement('div'); w.className = 'qx';
    w.innerHTML = '<div class="qx-bar" role="group" aria-label="' + T('أدوات الفكرة', 'Concept tools', '考点工具') + '">' + list.map(p => '<button type="button" class="qx-b" data-p="' + p[0] + '" aria-expanded="false">' + ic(p[1]) + '<span>' + p[2]() + '</span></button>').join('') + '</div><div class="qx-box" hidden></div>';
    foot.appendChild(w);
    const box = w.querySelector('.qx-box'); let open = '', n = 0;
    w.querySelectorAll('.qx-b').forEach(b => b.onclick = () => {
      const k = b.dataset.p, p = list.find(x => x[0] === k), me = ++n;
      w.querySelectorAll('.qx-b').forEach(x => { const on = x === b && open !== k; x.classList.toggle('on', on); x.setAttribute('aria-expanded', on); });
      if (box._off) { try { box._off(); } catch (e) { } box._off = null; }
      if (open === k) { open = ''; box.hidden = true; box.innerHTML = ''; return; }
      open = k; box.hidden = false; box.innerHTML = '<div class="ld sm" role="status"><span class="ld-ring" aria-hidden="true"></span></div>';
      CSCA.need({ ch: p[3], words: k === 'card' }).then(() => window.MEEP_CONCEPTS && MEEP_CONCEPTS.load()).then(() => { if (me !== n) return; box.innerHTML = ''; MEEP_QXP[k](box, q, card); }).catch(e => { if (me !== n) return; console.error(e); box.innerHTML = '<p class="muted">' + T('تعذّر التحميل. تحقّق من الاتصال ثم أعد المحاولة.', 'Could not load. Check your connection and try again.', '加载失败，请检查网络后重试。') + '</p>'; });
    });
  };
  /* tap a Chinese word anywhere in a question, an explanation or a lesson. Off while an exam is running. */
  document.addEventListener('click', e => {
    const Z = window.MEEP_ZHREAD, el = e.target; if (!window.MEEP || !window.CSCA || !el.closest) return; if (el.closest('.zp')) return;
    if (/^#\/(mock|exam|cbt|placement)\b/.test(location.hash) || document.documentElement.classList.contains('cbt-on')) return Z && Z.close();
    const area = el.closest('.zh,[lang="zh"]') || (lg() === 'zh' && el.closest('.qtext,.sol,.lsec')); if (!area || area === document.documentElement || el.closest('button,a,label,input,select,textarea,.opt,.zw,.vc-card,summary') || String(getSelection()).length > 12) { if (Z) Z.close(); return; }
    const at = { clientX: e.clientX, clientY: e.clientY, target: el }; if (Z) return Z.tap(at); if (!/[\u4e00-\u9fff]/.test(area.textContent)) return; CSCA.need({ ch: ['zhread'], words: true }).then(() => MEEP_ZHREAD.tap(at)).catch(() => { });
  });
  /* the question shown in Chinese only, whatever the interface language is */
  window.MEEP_IN_ZH = q => Object.assign({}, q, { ctx: 'none', q: { ar: q.q.zh, en: q.q.zh, zh: q.q.zh }, o: q.o.map(x => x && typeof x === 'object' ? { ar: x.zh, en: x.zh, zh: x.zh } : x), _zh: 1 });
})();
