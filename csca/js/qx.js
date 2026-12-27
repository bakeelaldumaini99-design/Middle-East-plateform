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
  window.MEEP_QX = function (card, q, foot, o) {
    if (!foot || !window.CSCA) return;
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
