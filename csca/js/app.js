/* ==========================================================================
   Middle East Educational Platform — CSCA Academy (app core)
   Founder: BAKEEL SHAJEA SHAJEA ALDUMAINI (see csca/js/founder.js)
   ========================================================================== */
(function () {
  'use strict';
  const CFG = window.MEEP_CONFIG || {};
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* ------------------------------------------------------------------ prefs */
  const PREF_KEY = 'meep:prefs';
  const prefs = Object.assign({ lang: 'ar', digits: 'ea', theme: 'auto', eq: 'intl' }, safeGet(PREF_KEY) || {});
  if (window.MathR) MathR.sym = prefs.eq === 'ar' ? 'ar' : 'intl'; // equations left to right with international symbols, or the Arabic school notation
  /* ?lang=ar|en|zh (from the /en/ and /zh/ home pages): open in that language, remember it, then drop it from the address */
  (function () { try { const u = new URL(location.href), q = u.searchParams.get('lang'); if (q === 'ar' || q === 'en' || q === 'zh') { prefs.lang = q; safeSet(PREF_KEY, prefs); u.searchParams.delete('lang'); history.replaceState(null, '', u.pathname + u.search + u.hash); } } catch (e) { } })();
  function safeGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  // متابعة من حيث توقف الطالب: آخر صفحة وموضع التمرير والتدريب/الاختبار غير المكتمل
  const INITIAL_HASH = location.hash;
  let resumedOnce = false;
  function rk(k) { return 'meep:resume:' + k + ':' + ((typeof user !== 'undefined' && user && user.sub) || 'guest'); }
  function rmKey(k) { try { localStorage.removeItem(rk(k)); } catch (e) { } safeSet(rk(k + 'End'), Date.now()); rsTouch(); }
  function rsSet(k, v) { if (v && typeof v === 'object') v.ts = Date.now(); safeSet(rk(k), v); rsTouch(); }
  function rsTouch() { safeSet(rk('ts'), Date.now()); cloudChanged(); }
  addEventListener('online', () => cloudChanged());
  function cloudChanged() { if (window.MEPAccount && typeof user !== 'undefined' && user && user.cloud) MEPAccount.changed('csca'); }
  let scrollT = null;
  window.addEventListener('scroll', () => { if (scrollT) return; scrollT = setTimeout(() => { scrollT = null; if (typeof user !== 'undefined' && user) { rsSet(('last'), { h: location.hash, y: Math.round(window.scrollY) }); if (D) lessonPos(); } }, 400); }, { passive: true });
  function savePrefs() { safeSet(PREF_KEY, prefs); }

  const t = k => (I18N[prefs.lang] && I18N[prefs.lang][k]) || I18N.en[k] || k;
  const L = o => {
    if (o == null) return '';
    if (typeof o === 'string') return o;
    return o[prefs.lang] || o.en || o.ar || o.zh || '';
  };
  const SUBJ_CTX = { math: 'math', physics: 'phys', chemistry: 'chem', chinese: 'none' };
  function ctxOf(q) {
    if (q && q.ctx) return q.ctx;
    const les = q && q.l && CUR.lessonById[q.l];
    if (les && les.ctx) return les.ctx;
    return SUBJ_CTX[(q && q.s) || 'math'] || 'math';
  }
  const R = (txt, ctx) => MathR.renderText(txt, { lang: prefs.lang, digits: prefs.digits, ctx: ctx || 'math' });
  const N = n => (prefs.lang === 'ar' && prefs.digits === 'ea') ? MathR.toEA(String(n)) : String(n);

  /* --------------------------------------------------------------- curriculum */
  const CUR = window.CURRICULUM;
  CUR.lessonById = {}; CUR.unitById = {};
  CUR.subjects.forEach(s => s.units.forEach(u => { CUR.unitById[u.id] = Object.assign(u, { s: s.id }); u.lessons.forEach(l => { l.s = s.id; l.u = u.id; CUR.lessonById[l.id] = l; }); }));
  const SUBJ = {}; CUR.subjects.forEach(s => SUBJ[s.id] = s);
  const PALETTE = { math: '#2A5CAA', physics: '#5B43A6', chemistry: '#0E7A68', chinese: '#A73A2E' };
  const SUBJ_ICON = { math: 'sigma', physics: 'atom', chemistry: 'flask', chinese: 'hanzi' };
  CUR.subjects.forEach(s => { if (PALETTE[s.id]) s.color = PALETTE[s.id]; s.ico = SUBJ_ICON[s.id]; });
  const LESSON_CONTENT = window.LESSONS || {};

  /* ----------------------------------------------------------------- question bank
     Questions arrive one chapter at a time (js/data.js). BANK keeps their original order. */
  const BANK = [];
  const QBY = {};
  const DATA = (window.CSCA && CSCA.M) || { n: { subj: {}, lesson: {}, byExam: {}, paper: {} } };
  function addQuestions(arr) {
    arr.forEach(q => { QBY[q.id] = q; });
    BANK.push(...arr); BANK.sort((a, b) => a._i - b._i);
  }
  if (window.CSCA) CSCA.onAdd(addQuestions);
  /* subject of a question id without loading its chapter (ids carry a subject prefix; generated ids carry the lesson) */
  function subjOfId(id) {
    if (QBY[id]) return QBY[id].s;
    const m = /^T-(.+)-\d+$/.exec(id); if (m) { const l = CUR.lessonById[m[1]]; return l ? l.s : null; }
    const p = String(id).split('-')[0];
    if ((p === 'S' || p === 'F') && /^[SF]-[mpcz]-/.test(id)) return { m: 'math', p: 'physics', c: 'chemistry', z: 'chinese' }[id[2]];
    if (p === 'ZA') return 'chinese';
    return { M: 'math', MM: 'math', MB: 'math', P: 'physics', PO: 'physics', PB: 'physics', C: 'chemistry', Z: 'chinese' }[p] || null;
  }
  /* questions built on the device have the same form of id as the studio questions of the bank */
  function inBank(id) { return !!(QBY[id] || (window.MEEP_ENGINE && IDX && MEEP_ENGINE.lessonOfId(id))); }
  const EXAMS = window.EXAMS || {};

  /* ------------------------------------------------------------------- user data */
  let user = safeGet('meep:session');
  let D = null;
  function dataKey() { return 'meep:u:' + (user ? user.sub : 'anon'); }
  function loadData() { D = Object.assign({ ans: {}, les: {}, act: {}, mocks: [], plan: null, xp: 0, last: null }, safeGet(dataKey()) || {}); if (window.MEEP_ENGINE) MEEP_ENGINE.ensure(); }
  function saveData() { safeSet(dataKey(), D); cloudChanged(); }
  /* ---------- مكان توقف الطالب في كل مادة: الدرس، والقسم داخل الدرس، ونسبة ما قرأه ---------- */
  const SEC_IDS = ['s-ki', 's-f', 's-sim', 's-ex', 's-q'];
  function secName(id, lid) { if (id && id.indexOf('k-') === 0) { const c = LESSON_CONTENT[lid] || {}; const x = (c.sec || []).find(z => 'k-' + z.k === id); return x ? L(x.t).replace(/\$/g, '') : ''; } return ({ 's-ki': t('keyIdeas'), 's-f': t('formulas'), 's-sim': t('interactive').split('—')[0].trim(), 's-ex': t('example'), 's-q': t('lessonQuiz') })[id] || ''; }
  function markAt(lid, extra) {
    const l = CUR.lessonById[lid]; if (!l) return;
    D.at = D.at || {}; const prev = D.at[l.s];
    D.at[l.s] = Object.assign({ l: lid, ts: Date.now(), p: 0, sec: '' }, prev && prev.l === lid ? { p: prev.p || 0, sec: prev.sec || '' } : {}, extra || {});
    D.lo = D.lo || {}; const lo = D.lo[lid] || { p: 0 }; D.lo[lid] = { p: Math.max(lo.p || 0, D.at[l.s].p || 0), t: Date.now() };
    saveData();
  }
  function lessonPos() {
    const m = /^#\/lesson\/([^?]+)/.exec(location.hash); if (!m) return;
    const lid = decodeURIComponent(m[1]); if (!CUR.lessonById[lid] || lessonRestoring) return;
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    let sec = ''; SEC_IDS.concat($$('.lsec').map(e => e.id)).forEach(id => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * .5) sec = id; });
    markAt(lid, { p: Math.round(p * 1000) / 1000, sec });
  }
  let lessonRestoring = false;
  function lessonNum(s, l) { const ui = s.units.findIndex(u => u.lessons.indexOf(l) !== -1); return ui < 0 ? '' : N(ui + 1) + '.' + N(s.units[ui].lessons.indexOf(l) + 1); }
  // لكل مادة: آخر درس وصل له الطالب (وإن أنهاه: الدرس التالي)
  function contItems() {
    const at = D.at || {}, out = [];
    CUR.subjects.forEach(s => {
      const a = at[s.id]; if (!a) return; let l = CUR.lessonById[a.l]; if (!l) return;
      const all = s.units.flatMap(u => u.lessons); let next = false;
      if (D.les[l.id]) { const n = all.slice(all.indexOf(l) + 1).find(x => !D.les[x.id]); if (!n) return; l = n; next = true; }
      out.push({ s, l, ts: a.ts || 0, next, p: next ? 0 : (a.p || 0), sec: next ? '' : a.sec, doneTitle: next ? L(CUR.lessonById[a.l].title) : '' });
    });
    return out.sort((x, y) => y.ts - x.ts);
  }
  function contHtml() {
    const it = contItems(), ar = prefs.lang === 'ar', zh = prefs.lang === 'zh';
    const T3 = (a, e, z) => ar ? a : zh ? z : e;
    const extra = [];
    const pr = safeGet(rk('prac')); if (pr && pr.ids && pr.h) { const sm = /s=(\w+)/.exec(pr.h); const sj = sm && SUBJ[sm[1]]; extra.push('<a class="cont-item" href="' + esc(pr.h) + '" style="--c:' + (sj ? sj.color : 'var(--gold)') + '"><span class="sym">✍️</span><span class="tx"><small>' + T3('تدريب لم يكتمل', 'Unfinished practice', '未完成的练习') + (sj ? ' · ' + L(sj.name) : '') + '</small><b>' + T3('السؤال ', 'Question ', '第') + N((pr.i || 0) + 1) + T3(' من ', ' of ', ' / ') + N(pr.ids.length) + '</b></span><span class="go">' + T3('كمّل', 'Continue', '继续') + (ar ? ' ←' : ' →') + '</span></a>'); }
    const mk = safeGet(rk('mock')); if (mk && mk.sig) { const [ss, ee] = mk.sig.split('|'); if (SUBJ[ss]) extra.push('<a class="cont-item" href="#/mock/' + ss + (ee ? '?exam=' + ee : '') + '" style="--c:' + SUBJ[ss].color + '"><span class="sym">⏱</span><span class="tx"><small>' + T3('اختبار لم يكتمل', 'Unfinished mock exam', '未完成的模拟考') + ' · ' + L(SUBJ[ss].name) + '</small><b>' + T3('بقي ', '', '剩余 ') + N(Math.ceil((mk.left || 0) / 60000)) + T3(' دقيقة — الوقت متوقف حتى تعود', ' min left — paused until you return', ' 分钟 — 计时已暂停') + '</b></span><span class="go">' + T3('كمّل', 'Continue', '继续') + (ar ? ' ←' : ' →') + '</span></a>'); }
    if (!it.length && !extra.length) return '';
    return '<section class="cont"><h2>↩ ' + T3('كمّل من حيث توقفت', 'Continue where you left off', '从上次停下的地方继续') + '</h2><div class="cont-list">' + extra.join('') + it.map(x =>
      '<a class="cont-item" href="#/lesson/' + x.l.id + '" style="--c:' + x.s.color + '"><span class="sym">' + ICO(x.s.ico) + '</span><span class="tx"><small>' + L(x.s.name) + ' · ' + t('lesson') + ' ' + lessonNum(x.s, x.l) + '</small><b>' + L(x.l.title) + '</b><em>' +
      (x.next ? T3('أنهيت «' + esc(x.doneTitle) + '» — هذا الدرس التالي', 'You finished “' + esc(x.doneTitle) + '” — this is next', '已完成「' + esc(x.doneTitle) + '」— 下一课') : x.p > .03 ? T3('وصلت إلى', 'You reached', '读到') + (x.sec ? ': ' + esc(secName(x.sec, x.l.id)) : '') + ' · ' + N(Math.round(x.p * 100)) + '%' : T3('فتحته ولم تكمله', 'Opened, not finished', '已打开，未完成')) +
      '</em><span class="bar"><i style="width:' + Math.round((x.next ? 0 : x.p) * 100) + '%"></i></span></span><span class="go">' + T3('كمّل', 'Continue', '继续') + (ar ? ' ←' : ' →') + '</span></a>').join('') + '</div></section>';
  }
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function act(field, n) { const k = today(); D.act[k] = D.act[k] || { q: 0, c: 0, m: 0, l: 0 }; D.act[k][field] = (D.act[k][field] || 0) + (n || 1); }
  function recordAnswer(q, ok, info) {
    const prev = D.ans[q.id];
    D.ans[q.id] = [ok ? 1 : 0, Date.now(), prev ? prev[2] + 1 : 1];
    act('q'); if (ok) { act('c'); D.xp += prev && prev[0] ? 2 : 10; }
    if (window.MEEP_ENGINE) try { MEEP_ENGINE.onAnswer(q, ok, info || {}); } catch (e) { console.error(e); }
    if (window.MEEP_CLOUD) MEEP_CLOUD.answer(q, ok, info);
    saveData();
  }

  // active study time: +1 minute for each active minute
  let lastInteract = Date.now();
  ['click', 'keydown', 'scroll', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { lastInteract = Date.now(); }, { passive: true }));
  setInterval(() => { if (D && user && document.visibilityState === 'visible' && Date.now() - lastInteract < 120000) { act('m'); saveData(); } }, 60000);

  /* ---------------------------------------------------------------- stats helpers */
  let IDX = null; // lesson → [[id, d, exam]] for all questions (js/data.js index), loaded in the background
  function lessonIds(lid) {
    if (IDX && IDX[lid]) return IDX[lid].map(x => x[0]);
    return BANK.filter(q => q.l === lid).map(q => q.id);
  }
  function lessonStats(lid) {
    const ids = lessonIds(lid); let a = 0, c = 0;
    ids.forEach(id => { const r = D.ans[id]; if (r) { a++; c += r[0]; } });
    return { total: ((DATA.n.lesson || {})[lid] || {}).t || ids.length, attempted: a, correct: c, acc: a ? c / a : null };
  }
  function subjectStats(sid) {
    let a = 0, c = 0;
    Object.keys(D.ans).forEach(id => { if (subjOfId(id) === sid) { a++; c += D.ans[id][0]; } });
    const qs = { length: ((DATA.n.subj || {})[sid] || {}).u || 0 };
    const les = CUR.subjects.find(s => s.id === sid).units.flatMap(u => u.lessons);
    const ld = les.filter(l => D.les[l.id]).length;
    return { total: qs.length, attempted: a, correct: c, acc: a ? c / a : null, lessons: les.length, lessonsDone: ld };
  }
  function streak() {
    let s = 0; const d = new Date();
    for (;;) {
      const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const a = D.act[k];
      if (a && (a.q || a.l || a.m)) { s++; d.setDate(d.getDate() - 1); }
      else if (s === 0 && k === today()) { d.setDate(d.getDate() - 1); }
      else break;
      if (s > 999) break;
    }
    return s;
  }
  function levelInfo() {
    const xp = D.xp + Object.keys(D.les).length * 30;
    const th = [0, 300, 1200, 3000, 6000];
    let lv = 1; th.forEach((v, i) => { if (xp >= v) lv = i + 1; });
    const next = th[lv] || th[th.length - 1] * 1.5;
    const prev = th[lv - 1];
    return { xp, lv, name: t('level' + lv), pct: Math.min(1, (xp - prev) / (next - prev)), next };
  }

  /* -------------------------------------------------------------------- UI shell */
  function applyPrefs() {
    const h = document.documentElement;
    h.lang = prefs.lang; h.dir = prefs.lang === 'ar' ? 'rtl' : 'ltr';
    if (prefs.theme === 'auto') h.removeAttribute('data-theme'); else h.setAttribute('data-theme', prefs.theme);
    document.title = t('brand') + ' | ' + t('brandSub');
    h.style.setProperty('--fs', prefs.fs || 1); h.classList.toggle('focus-on', !!prefs.focus);
  }
  function langPills() {
    return '<div class="lang-pills" role="group" aria-label="Language">' +
      [['ar', 'ع'], ['en', 'EN'], ['zh', '中']].map(([k, l]) => '<button data-lang="' + k + '" class="' + (prefs.lang === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div>';
  }
  function bindLang(root) {
    // تغيير اللغة يبقي الطالب في نفس الصفحة ونفس المكان منها
    $$('[data-lang]', root).forEach(b => b.onclick = () => {
      const h = location.hash, max = document.documentElement.scrollHeight - innerHeight, f = max > 0 ? scrollY / max : 0;
      prefs.lang = b.dataset.lang; savePrefs(); applyPrefs(); lessonRestoring = true; boot();
      if (location.hash !== h) { try { history.replaceState(null, '', location.pathname + location.search + h); } catch (e) { } route(); }
      const go = () => { const m = document.documentElement.scrollHeight - innerHeight; scrollTo(0, Math.round(f * m)); };
      [30, 300, 900].forEach(ms => setTimeout(go, ms)); setTimeout(() => { lessonRestoring = false; }, 1100);
    });
  }
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('show'), 2200); }

  /* ----------------------------------------------------------------- login gate */
  function renderGate() {
    const L = (ar, en, zh) => prefs.lang === 'ar' ? ar : prefs.lang === 'zh' ? zh : en;
    const GLOGO = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" style="vertical-align:-3px"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
    const counts = bankCounts();
    $('#root').innerHTML = `
    <div class="gate">
      <section class="gate-art">
        <div class="row" style="justify-content:space-between;position:relative;z-index:1">
          <div class="brand"><img src="../assets/brand/meep-mark.webp" alt="MEEP"><div><b>${t('brand')}</b><small>${t('brandSub')}</small></div></div>
          ${langPills()}
        </div>
        <svg class="gate-orbit" viewBox="0 0 400 400" aria-hidden="true">
          <g fill="none" stroke="rgba(229,199,122,.5)"><ellipse cx="200" cy="200" rx="180" ry="70"/><ellipse cx="200" cy="200" rx="180" ry="70" transform="rotate(60 200 200)"/><ellipse cx="200" cy="200" rx="180" ry="70" transform="rotate(120 200 200)"/></g>
          <circle cx="200" cy="200" r="18" fill="rgba(229,199,122,.8)"/>
          <circle r="7" fill="#fff"><animateMotion dur="6s" repeatCount="indefinite" path="M20,200 a180,70 0 1,0 360,0 a180,70 0 1,0 -360,0"/></circle>
        </svg>
        <div style="position:relative;z-index:1">
          <span class="pill" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(229,199,122,.5)">CSCA · 2026–2027</span>
          <h1>${t('heroTitle')}</h1>
          <p>${t('heroSub')}</p>
        </div>
        <div class="gate-stats">
          <div><b>${N(counts.total)}</b>${t('totalQ')}</div>
          <div><b>${N(counts.exam)}</b>${t('examSourced')}</div>
          <div><b>${N(counts.sims)}</b>${t('interactiveCount')}</div>
        </div>
      </section>
      <section class="gate-form">
        <div class="gate-card">
          <img class="logo-lg" src="../assets/brand/meep-mark.webp" alt="MEEP">
          <h2>${t('brand')}</h2>
          <div class="muted" style="font-weight:700;color:var(--gold)">${t('brandSub')}</div>
          <div class="gate-resume"><b>${L('↩ كمّل من حيث توقفت', '↩ Pick up where you left off', '↩从上次停下的地方继续')}</b><span>${L('كل ما تحله يُحفظ تلقائياً: الدروس، والأسئلة، والاختبار الذي لم تكمله بوقته المتبقي.', 'Everything is saved automatically: lessons, questions, and any unfinished exam with its remaining time.', '一切自动保存：课程、题目，以及未完成考试的剩余时间。')}</span></div>
          <button class="btn gate-g" id="accLogin" type="button">${GLOGO} ${t('signInGoogle')}</button>
          <p class="gate-note">${L('ادخل مرة واحدة، وتقدمك ينتظرك على أي جهاز: جوالك أو كمبيوترك.', 'Sign in once and your progress follows you to any device.', '登录一次，进度在任何设备上等你。')}</p>
          <div class="gate-or"><span>${L('أو', 'or', '或')}</span></div>
          <button class="btn ghost gate-wo" id="previewBtn" type="button">${L('ابدأ بدون حساب', 'Start without an account', '不登录直接开始')}</button>
          <p class="gate-note">${L('تقدمك يُحفظ على هذا الجهاز وتكمل منه متى شئت، ولو دخلت بحساب Google لاحقاً يُنقل كل تقدمك معك.', 'Your progress is kept on this device so you can continue any time — sign in with Google later and it all moves with you.', '进度保存在本设备，随时继续；之后用 Google 登录，进度会全部带走。')}</p>
        </div>
        <a class="btn ghost sm" href="../">${t('backHome')}</a>
        <div class="gate-designer">${MEEP_FOUNDER.svg(28)} <b>${t('designer')}</b></div>
        <div class="gate-note" style="max-width:420px;text-align:center">${t('disclaimer')}</div>
      </section>
    </div>`;
    bindLang($('#root'));
    if (window.MEEP_ACADEMY) MEEP_ACADEMY.mountEmailLogin();
    $('#previewBtn').onclick = () => signIn({ sub: 'preview', name: L('طالب', 'Student', '同学'), email: '', picture: '', preview: true });
    const g = $('#accLogin');
    if (!window.MEPAccount || !MEPAccount.configured()) { g.style.display = 'none'; g.nextElementSibling.style.display = 'none'; $('.gate-or').style.display = 'none'; }
    else g.onclick = () => MEPAccount.available() ? MEPAccount.signIn() : MEPAccount.ready.then(() => MEPAccount.available() ? MEPAccount.signIn() : MEPAccount.open());
  }
  function setupGoogle() {
    const id = CFG.googleClientId;
    if (!id) {
      if (CFG.allowPreviewWithoutGoogle) {
        $('#previewBox').classList.remove('hidden');
        $('#gbtn').innerHTML = '<button class="btn" disabled>G&nbsp; ' + t('signInGoogle') + '</button>';
        $('#previewBtn').onclick = () => signIn({ sub: 'preview', name: prefs.lang === 'ar' ? 'طالب' : prefs.lang === 'zh' ? '同学' : 'Student', email: '', picture: '', preview: true });
      }
      return;
    }
    const init = () => {
      google.accounts.id.initialize({ client_id: id, callback: r => { const p = decodeJwt(r.credential); if (p) signIn({ sub: p.sub, name: p.name || p.email, email: p.email, picture: p.picture }); }, auto_select: false, ux_mode: 'popup' });
      google.accounts.id.renderButton($('#gbtn'), { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'continue_with', locale: prefs.lang === 'zh' ? 'zh_CN' : prefs.lang });
    };
    if (window.google && google.accounts) init();
    else { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init; document.head.appendChild(s); }
  }
  function decodeJwt(tok) {
    try { const b = tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(atob(b).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''))); } catch (e) { return null; }
  }
  function signIn(u) { user = u; safeSet('meep:session', u); loadData(); act('l', 0); saveData(); if (!location.hash || location.hash === '#/' || location.hash === '#') location.hash = '#/home'; boot(); }
  window.MEEP_SIGNIN = u => signIn(u);
  function signOut() {
    if (window.MEEP_ACADEMY) MEEP_ACADEMY.onSignOut();
    if (user && user.cloud && window.MEPAccount && MEPAccount.user()) { MEPAccount.signOut(); return; } // يكمل عبر onSignOut
    localSignOut();
  }
  function localSignOut() {
    if (user && user.cloud) { // حماية الأجهزة المشتركة: التقدم يبقى في الحساب ويُمسح من الجهاز
      try { RES_KEYS.concat(['ts']).forEach(k => localStorage.removeItem(rk(k))); localStorage.removeItem(dataKey()); } catch (e) { }
    }
    try { localStorage.removeItem('meep:session'); } catch (e) { } if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); user = null; boot();
  }

  /* --------------------------------------------- الحساب: التقدم على كل الأجهزة */
  const RES_KEYS = ['last', 'prac', 'mock', 'pracEnd', 'mockEnd'];
  function resumeBlob() { const o = {}; RES_KEYS.forEach(k => { const v = safeGet(rk(k)); if (v != null) o[k] = v; }); return o; }
  function mergeResume(l, r) {
    l = l || {}; r = r || {};
    const pick = k => { const a = l[k], b = r[k]; return !a ? b : !b ? a : (a.ts || 0) >= (b.ts || 0) ? a : b; };
    const o = {}; if (pick('last')) o.last = pick('last');
    ['prac', 'mock'].forEach(k => { const end = Math.max(l[k + 'End'] || 0, r[k + 'End'] || 0), v = pick(k); if (end) o[k + 'End'] = end; if (v && (v.ts || 0) > end) o[k] = v; });
    return o;
  }
  function mergeD(a, b) {
    a = a || {}; b = b || {};
    const o = Object.assign({}, b, a);
    o.ans = Object.assign({}, b.ans || {}); Object.keys(a.ans || {}).forEach(k => { const x = a.ans[k], y = o.ans[k]; if (!y || (x[1] || 0) >= (y[1] || 0)) o.ans[k] = x; });
    o.les = Object.assign({}, b.les || {}, a.les || {});
    o.act = Object.assign({}, b.act || {}); Object.keys(a.act || {}).forEach(d => { const x = a.act[d], y = o.act[d] || {}; const z = {}; new Set(Object.keys(x).concat(Object.keys(y))).forEach(f => { z[f] = Math.max(x[f] || 0, y[f] || 0); }); o.act[d] = z; });
    const seen = {}; o.mocks = (b.mocks || []).concat(a.mocks || []).filter(m => { const k = m.s + '|' + m.date; if (seen[k]) return false; seen[k] = 1; return true; }).sort((x, y) => x.date - y.date);
    o.xp = Math.max(a.xp || 0, b.xp || 0);
    o.certPass = Object.assign({}, b.certPass || {}); Object.keys(a.certPass || {}).forEach(k => { const x = a.certPass[k], y = o.certPass[k]; if (!y || x.score > y.score) o.certPass[k] = x; });
    o.at = Object.assign({}, b.at || {}); Object.keys(a.at || {}).forEach(k => { const x = a.at[k], y = o.at[k]; if (!y || (x.ts || 0) >= (y.ts || 0)) o.at[k] = x; });
    o.plan = a.plan || b.plan || null;
    if (window.MEEP_ENGINE) MEEP_ENGINE.merge(o, a, b);
    return o;
  }
  function cloudSignIn(u) {
    const sub = 'sb:' + u.id, key = 'meep:u:' + sub;
    // أول دخول من هذا الجهاز: ننقل تقدم الدخول التجريبي إلى الحساب
    if (!safeGet(key)) {
      const prevSub = user && !user.cloud ? user.sub : 'preview';
      const old = safeGet('meep:u:' + prevSub);
      if (old) {
        safeSet(key, old);
        RES_KEYS.forEach(k => { const v = safeGet('meep:resume:' + k + ':' + prevSub); if (v != null) safeSet('meep:resume:' + k + ':' + sub, v); });
      }
    }
    const md = u.user_metadata || {};
    const nu = { sub, name: md.full_name || (u.email || '').split('@')[0], email: u.email || '', picture: u.picture || '', cloud: true };
    if (user && user.sub === sub) { user = nu; safeSet('meep:session', nu); }
    else { user = nu; safeSet('meep:session', nu); loadData(); if (!location.hash || location.hash === '#/' || location.hash === '#') location.hash = '#/home'; boot(); }
    MEPAccount.register('csca', {
      get: () => ({ d: D, r: resumeBlob() }),
      set: o => {
        D = Object.assign({ ans: {}, les: {}, act: {}, mocks: [], plan: null, xp: 0, last: null }, o.d || {});
        safeSet(dataKey(), D);
        const r = o.r || {}; RES_KEYS.forEach(k => { try { if (r[k] != null) localStorage.setItem(rk(k), JSON.stringify(r[k])); else localStorage.removeItem(rk(k)); } catch (e) { } });
        const h = location.hash || '';
        if (!/^#\/mock\//.test(h)) route();
      },
      merge: (l, r) => {
        return { d: mergeD(l && l.d, r && r.d), r: mergeResume(l && l.r, r && r.r) };
      },
      onSignOut: () => { if (user && user.cloud) localSignOut(); }
    });
  }
  if (window.MEPAccount) {
    MEPAccount.onChange(u => { if (u && (!user || user.sub !== 'sb:' + u.id)) cloudSignIn(u); });
    MEPAccount.ready.then(u => {
      if (u) { if (!user || user.sub !== 'sb:' + u.id) cloudSignIn(u); }
      else if (user && user.cloud && MEPAccount.available()) localSignOut(); // انتهت جلسة الحساب
    });
  }

  function bankCounts() { const n = DATA.n; const u = n.uniq || n.total || 0, e = n.uexam || n.exam || 0; return { total: u, exam: e, trial: u - e, sims: n.sims || 0, lessons: n.lessons || 0, words: n.words || 0, papers: n.papers || 0 }; }

  /* ----------------------------------------------------------------- app shell */
  function renderShell() {
    const nav = [
      ['home', 'home', t('home')],
      ['subject/math', 'sigma', t('math'), 'math'], ['subject/physics', 'atom', t('physics'), 'physics'], ['subject/chemistry', 'flask', t('chemistry'), 'chemistry'], ['subject/chinese', 'hanzi', t('chinese'), 'chinese'],
      ['bank', 'layers', t('bank')], ['mocks', 'timer', t('mocks')], ['plan', 'calendar', t('plan')], ['progress', 'chart', t('progress')], ['settings', 'gear', t('settings')], ['about', 'info', t('about')]
    ];
    const cnt = s => N((x => x.u || x.t || 0)((DATA.n.subj || {})[s] || {}));
    $('#root').innerHTML = `
    <div class="shell">
      <aside class="side" id="side">
        <a class="brand" href="#/home"><img src="../assets/brand/meep-mark.webp" alt="MEEP"><div><b>${t('brand')}</b><small>${t('brandSub')}</small></div></a>
        <nav class="nav" id="nav">
          ${window.MEEP_UI ? MEEP_UI.nav() : nav.slice(0, 1).map(navItem).join('') + '<div class="nav-cap">' + t('subjects') + '</div>' + nav.slice(1, 5).map(n => navItem(n, cnt(n[3]))).join('') + '<div class="nav-cap">CSCA</div>' + nav.slice(5).map(n => navItem(n)).join('')}
        </nav>
        <div class="side-foot">
          <a class="fd-side" href="..${MEEP_FOUNDER.page[prefs.lang]}">${MEEP_FOUNDER.svg(38)}<span><small>${t('designerRole')}</small><b>${t('designerName')}</b></span></a>
          <a href="${CFG.officialSite}" target="_blank" rel="noopener">${t('officialSite')} ↗</a><br>
          <a href="../">${t('backHome')}</a>
        </div>
      </aside>
      <div class="main">
        <header class="top">
          <button class="menu" id="menuBtn" aria-label="Menu">${ICO('menu')}</button>
          <div class="search"><input id="q" placeholder="${t('search')}" autocomplete="off"><div class="search-res hidden" id="qres"></div></div>
          <div class="top-right">
            ${langPills()}
            <button type="button" class="user-chip" id="accChip" data-mep-acc style="cursor:pointer;font:inherit;color:inherit" title="${user.cloud ? esc(user.email) : (prefs.lang === 'ar' ? 'احفظ تقدمك في حساب ليظهر على كل الأجهزة' : prefs.lang === 'zh' ? '登录账户以同步进度' : 'Save your progress to an account')}">${user.picture ? '<img src="' + esc(user.picture) + '" alt="" referrerpolicy="no-referrer">' : '<span class="ph">' + ICO(user.cloud ? 'cloud' : 'user') + '</span>'}<span>${esc(user.name)}${user.cloud ? '' : ' · ' + (prefs.lang === 'ar' ? 'احفظ تقدمك' : prefs.lang === 'zh' ? '保存进度' : 'Save progress')}</span></button>
            <button type="button" class="btn ghost sm asst-top" id="asstBtn" title="${prefs.lang === 'ar' ? 'المساعد' : prefs.lang === 'zh' ? '学习助手' : 'Assistant'}" aria-label="${prefs.lang === 'ar' ? 'المساعد' : prefs.lang === 'zh' ? '学习助手' : 'Assistant'}">${ICO('chat')}</button>
            <button type="button" class="btn ghost sm" id="readBtn" title="${T3('حجم الخط ووضع التركيز', 'Text size and focus mode', '字号与专注模式')}" aria-label="${T3('حجم الخط ووضع التركيز', 'Text size and focus mode', '字号与专注模式')}" aria-expanded="false">${ICO('textsize')}</button>
            <button type="button" class="btn ghost sm" id="themeBtn" title="${prefs.lang === 'ar' ? 'الوضع الليلي / النهاري' : prefs.lang === 'zh' ? '深色/浅色' : 'Dark / light'}" aria-label="${prefs.lang === 'ar' ? 'الوضع الليلي / النهاري' : prefs.lang === 'zh' ? '深色/浅色' : 'Dark / light'}">${ICO(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>
            <button type="button" class="btn ghost sm" id="viewBtn" title="${desk() ? (prefs.lang === 'ar' ? 'عرض الجوال' : prefs.lang === 'zh' ? '手机视图' : 'Phone view') : (prefs.lang === 'ar' ? 'عرض الكمبيوتر' : prefs.lang === 'zh' ? '电脑视图' : 'Computer view')}">${ICO(desk() ? 'phone' : 'desktop')}</button>
            <button class="btn ghost sm" id="outBtn" title="${t('signOut')}" aria-label="${t('signOut')}">${ICO('logout')}</button>
          </div>
        </header>
        <div class="print-head"><img src="../assets/brand/logo-96.png" alt="" width="54" height="54"><div><b>${t('brand')}</b><span>${MEEP_FOUNDER.say('founder', prefs.lang)}</span></div><i>middleeast.stream/csca</i></div>
        <main class="view" id="view" tabindex="-1"></main>
        ${window.MEEP_UI ? MEEP_UI.tabbar() : ''}
        <footer class="foot">
          <span>© ${new Date().getFullYear()} <b>${t('brand')}</b></span>
          <a class="fd-line" href="..${MEEP_FOUNDER.page[prefs.lang]}">${MEEP_FOUNDER.svg(20)}<span>${MEEP_FOUNDER.say('founder', prefs.lang)}</span></a>
          <span>${t('disclaimer')}</span>
        </footer>
      </div>
    </div>`;
    bindLang($('#root'));
    $('#outBtn').onclick = signOut;
    $('#viewBtn').onclick = () => { try { localStorage.setItem('mep-view', desk() ? 'phone' : 'desk'); } catch (e) {} location.reload(); };
    $('#accChip').onclick = () => { if (window.MEEP_UI) MEEP_UI.accountDialog(false); else if (window.MEPAccount) MEPAccount.open(); };
    $('#asstBtn').onclick = () => { if (window.Assistant && Assistant.toggle) Assistant.toggle(); };
    $('#themeBtn').onclick = () => { const dark = document.documentElement.dataset.theme === 'dark'; prefs.theme = dark ? 'light' : 'dark'; savePrefs(); applyPrefs(); $('#themeBtn').innerHTML = ICO(dark ? 'moon' : 'sun'); };
    $('#readBtn').onclick = e => { e.stopPropagation(); readMenu($('#readBtn')); };
    if (prefs.focus) focusExit();
    $('#menuBtn').onclick = () => toggleSide(true);
    // أي اختيار من القائمة يغلقها فوراً، حتى لو كان الطالب في نفس الصفحة
    $('#side').addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      toggleSide(false);
      if (a.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
    });
    setupSearch();
  }
  /* text size and reading (focus) mode */
  const SIZES = [0.9, 1, 1.12, 1.25, 1.4];
  function setSize(d) { let i = SIZES.indexOf(prefs.fs || 1); if (i < 0) i = 1; i = d === 0 ? 1 : Math.max(0, Math.min(SIZES.length - 1, i + d)); prefs.fs = SIZES[i]; savePrefs(); applyPrefs(); return prefs.fs; }
  function setFocus(on) { prefs.focus = !!on; savePrefs(); applyPrefs(); if (on) focusExit(); else { const b = $('#focusX'); if (b) b.remove(); } }
  function focusExit() { if ($('#focusX')) return; const b = document.createElement('button'); b.id = 'focusX'; b.type = 'button'; b.className = 'btn sm'; b.innerHTML = ICO('x') + ' ' + T3('إنهاء وضع التركيز', 'Exit focus mode', '退出专注模式'); b.onclick = () => setFocus(false); document.body.appendChild(b); }
  function readMenu(btn) {
    const old = $('#readMenu'); if (old) { old.remove(); btn.setAttribute('aria-expanded', 'false'); return; }
    const m = document.createElement('div'); m.id = 'readMenu'; m.className = 'read-menu';
    m.innerHTML = '<b>' + T3('حجم الخط', 'Text size', '字号') + '</b><div class="row"><button type="button" class="btn ghost sm" data-d="-1" aria-label="' + T3('تصغير الخط', 'Smaller text', '缩小') + '">A−</button><output class="num"></output><button type="button" class="btn ghost sm" data-d="1" aria-label="' + T3('تكبير الخط', 'Larger text', '放大') + '">A+</button><button type="button" class="btn ghost sm" data-d="0">' + T3('الأصلي', 'Reset', '默认') + '</button></div>' +
      '<button type="button" class="btn sm" data-f>' + ICO('book') + ' ' + T3('وضع القراءة والتركيز', 'Reading and focus mode', '阅读专注模式') + '</button>' +
      '<button type="button" class="btn ghost sm read-view">' + ICO(desk() ? 'phone' : 'desktop') + ' ' + (desk() ? T3('عرض الجوال', 'Phone view', '手机视图') : T3('عرض الكمبيوتر', 'Computer view', '电脑视图')) + '</button>';
    $('.read-view', m).onclick = () => $('#viewBtn').click();
    const show = () => { $('output', m).textContent = N(Math.round((prefs.fs || 1) * 100)) + '%'; };
    $$('[data-d]', m).forEach(b => b.onclick = () => { setSize(+b.dataset.d); show(); });
    $('[data-f]', m).onclick = () => { m.remove(); setFocus(true); };
    btn.parentNode.appendChild(m); btn.setAttribute('aria-expanded', 'true'); show();
    const off = e => { if (!m.contains(e.target) && e.target !== btn) { m.remove(); btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', off); } };
    setTimeout(() => document.addEventListener('click', off), 0);
  }
  function navItem(n, count) {
    const ic = window.ICO && ICO(n[1]);
    return '<a href="#/' + n[0] + '" data-r="' + n[0] + '"><span class="ico">' + (ic || n[1]) + '</span>' + n[2] + (count != null ? '<span class="cnt">' + count + '</span>' : '') + '</a>';
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { toggleSide(false); const m = $('#readMenu'); if (m) m.remove(); if (prefs.focus && !document.querySelector('.dlg-back')) setFocus(false); } });
  function desk() { try { return localStorage.getItem('mep-view') === 'desk'; } catch (e) { return false; } }
  function toggleSide(open) {
    const s = $('#side'); if (!s) return;
    s.classList.toggle('open', open);
    let sc = $('.scrim');
    if (open && !sc) { sc = document.createElement('div'); sc.className = 'scrim'; sc.onclick = () => toggleSide(false); document.body.appendChild(sc); }
    if (!open && sc) sc.remove();
  }
  function setupSearch() {
    const inp = $('#q'), res = $('#qres');
    const items = [];
    CUR.subjects.forEach(s => s.units.forEach(u => u.lessons.forEach(l => items.push({ h: '#/lesson/' + l.id, t: L(l.title), sub: L(s.name) + ' · ' + L(u.title), k: [l.title.ar, l.title.en, l.title.zh, (l.kw || '')].join(' ').toLowerCase() }))));
    inp.oninput = () => {
      const v = inp.value.trim().toLowerCase();
      if (!v) { res.classList.add('hidden'); return; }
      const m = items.filter(i => i.k.includes(v)).slice(0, 8);
      res.innerHTML = m.length ? m.map(i => '<a href="' + i.h + '">' + esc(i.t) + '<small>' + esc(i.sub) + '</small></a>').join('') : '<a>—</a>';
      res.classList.remove('hidden');
    };
    inp.onblur = () => setTimeout(() => res.classList.add('hidden'), 200);
    document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); inp.focus(); } });
  }

  /* --------------------------------------------------------------------- router */
  let cleanup = null, routeSeq = 0;
  /* what each page needs from js/data.js before it can render */
  function needsFor(p0, parts, params) {
    const s = params.get('s'), one = s && SUBJ[s] ? [s] : 'all', gen = a => (a || []).some(x => /^[SF]-/.test(x) && !inBank(x)) ? ['studio'] : [], rs = k => { const x = safeGet(rk(k)); return gen(x && x.ids); };
    switch (p0) {
      case 'home': case 'mocks': case 'plan': case 'settings': case 'about': case 'courses': case 'course': case 'watch': case 'start': case 'learn': case 'week': return null;
      case 'admin': return { admin: true };
      case 'adaptive': { const l = CUR.lessonById[params.get('l')]; if (l) return { units: [l.u], les: [l.s] }; return { subj: s && SUBJ[s] ? [s] : (window.MEEP_UI ? MEEP_UI.mySubjects() : 'all'), les: s && SUBJ[s] ? [s] : (window.MEEP_UI ? MEEP_UI.mySubjects() : 'all') }; }
      case 'notebook': case 'review-due': case 'saved': return { subj: 'all', les: 'all', ch: gen(Object.keys(D.nb || {}).concat(Object.keys(D.sv || {}))) };
      case 'science-lab': return { ch: params.get('t') ? ['tools', 'plot', 'solve', 'concepts'] : ['tools'] };
      case 'picks': { const it = ((window.MEEP_CLOUD && MEEP_CLOUD.setting('picks')) || {}).items || []; return { subj: [...new Set(it.filter(x => x.t === 'q').map(x => subjOfId(x.id)).filter(Boolean))], ch: ['coach', 'concepts'] }; }
      case 'my-uni': return { ch: ['unis'] };
      case 'zh-phrases': return { ch: ['zhread'], words: true };
      case 'question-studio': return { ch: ['concepts', 'studio'] };
      case 'scan': return { ch: ['scan'] };
      case 'remedy': return { subj: 'all', ch: ['coach'] };
      case 'exam-mode': case 'guide': case 'final': case 'excellence': case 'bakeel-week': case 'award': return { subj: s && SUBJ[s] ? [s] : (window.MEEP_UI ? MEEP_UI.mySubjects() : 'all'), ch: ['coach'], words: p0 === 'final' || p0 === 'guide' };
      case 'weekly': return { subj: s && SUBJ[s] ? [s] : 'all' };
      case 'lab': { // the list needs only the simulations; an open simulation also needs its subject's lessons (law, tip)
        const m = (DATA.simMeta || {})[params.get('sim')], l = m && (m.l || []).map(x => CUR.lessonById[x]).find(Boolean);
        return { sims: true, les: l ? [l.s] : [] };
      }
      case 'report': return { subj: s && SUBJ[s] ? [s] : 'all', ch: gen([].concat(...(D.mocks || []).map(m => m.ids || []))) };
      case 'studio': return { les: ['math'] };
      case 'freq': case 'concepts': return { ch: ['concepts'] };
      case 'syllabus': case 'series': return { ch: ['series'] };
      case 'concept': { const l = CUR.lessonById[(parts[1] || '').split('.')[0]]; return l ? { units: [l.u], ch: ['concepts'], words: true } : { ch: ['concepts'] }; }
      case 'subject': return SUBJ[parts[1]] ? { subj: [parts[1]], les: [parts[1]] } : null;
      case 'lesson': { const l = CUR.lessonById[parts[1]]; return l ? { units: [l.u], les: [l.s], sims: true } : null; }
      case 'bank': return { subj: one };
      case 'practice': {
        const l = CUR.lessonById[params.get('l')];
        if (l) return { units: [l.u] };
        if (params.get('ids') && sessionIds) return null;
        return { subj: one, ch: rs('prac') };
      }
      case 'mock': return SUBJ[parts[1]] ? { subj: [parts[1]], ch: rs('mock') } : null;
      case 'q': { if (/^[SF]-/.test(parts[1] || '') && !inBank(parts[1])) return { subj: [subjOfId(parts[1])], ch: ['concepts', 'studio'] }; const sj = subjOfId(parts[1]); return { subj: sj ? [sj] : 'all' }; }
      case 'progress': return { subj: 'all' };
      case 'words': return { words: true };
      case 'review': case 'tri': return { subj: one, les: one };
      case 'placement': case 'certs': case 'certexam': return { subj: one };
      default: return { subj: 'all', les: 'all', sims: true, words: true };
    }
  }
  function loaderHTML() {
    return '<div class="ld" role="status" aria-live="polite"><span class="ld-ring" aria-hidden="true"></span><span>' + (prefs.lang === 'ar' ? 'جارٍ تحميل المحتوى…' : prefs.lang === 'zh' ? '正在加载内容…' : 'Loading content…') + '</span><small class="ld-fd">' + MEEP_FOUNDER.say('founded', prefs.lang) + '</small></div>';
  }
  function route() {
    if (!user) return;
    if (cleanup) { try { cleanup(); } catch (e) { } cleanup = null; }
    const h = location.hash.replace(/^#\/?/, '') || 'home';
    const [path, qs] = h.split('?');
    const parts = path.split('/');
    const params = new URLSearchParams(qs || '');
    $$('#nav a, .btab a').forEach(a => { const on = path === a.dataset.r || (parts[0] === 'subject' && a.dataset.r === path) || (parts[0] === 'lesson' && CUR.lessonById[parts[1]] && a.dataset.r === 'subject/' + CUR.lessonById[parts[1]].s); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    toggleSide(false);
    const v = $('#view');
    const views = { home: vHome, subject: () => vSubject(parts[1]), lesson: (v2, p2) => vLesson(parts[1], v2, p2), bank: vBank, practice: vPractice, mocks: vMocks, mock: () => vMockRun(parts[1], params), plan: vPlan, progress: vProgress, settings: vSettings, about: vAbout, q: () => vSingle(parts[1]) };
    if (window.MEEP_FEATURES) Object.assign(views, MEEP_FEATURES.views);
    if (window.MEEP_VIEWS) Object.assign(views, MEEP_VIEWS);
    const seq = ++routeSeq;
    const render = () => {
      if (seq !== routeSeq) return;
      if (window.MEEP_STUDIO && MEEP_STUDIO.adoptAll) MEEP_STUDIO.adoptAll();
      ((window.MEEP_VIEWS && MEEP_VIEWS[parts[0]]) || views[parts[0]] || vHome)(v, params);
      v.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      rsSet(('last'), { h: location.hash, y: 0 });
    };
    const spec = window.CSCA ? needsFor(parts[0], parts, params) : null;
    if (!spec || CSCA.ready(spec)) return render();
    v.innerHTML = loaderHTML();
    CSCA.need(spec).then(render, () => {
      if (seq !== routeSeq) return;
      v.innerHTML = '<div class="card ld-err"><p>' + (prefs.lang === 'ar' ? 'تعذّر تحميل المحتوى. تحقّق من الاتصال ثم أعد المحاولة.' : prefs.lang === 'zh' ? '内容加载失败，请检查网络后重试。' : 'Could not load the content. Check your connection and try again.') + '</p><button class="btn" id="ldRetry">' + (prefs.lang === 'ar' ? 'أعد المحاولة' : prefs.lang === 'zh' ? '重试' : 'Try again') + '</button></div>';
      $('#ldRetry').onclick = route;
    });
  }
  /* the question index lets the dashboard and progress pages count answers per lesson without loading questions */
  function loadIndex() {
    if (IDX || !window.CSCA) return Promise.resolve(IDX);
    return CSCA.index().then(x => { IDX = x; return x; }, () => null);
  }

  /* ------------------------------------------------------------------ components */
  function ring(pct, color) {
    const r = 30, c = 2 * Math.PI * r, v = pct == null ? 0 : pct;
    return `<svg class="ring" viewBox="0 0 74 74"><circle cx="37" cy="37" r="${r}" fill="none" stroke="var(--card-2)" stroke-width="8"/><circle cx="37" cy="37" r="${r}" fill="none" stroke="${color || 'var(--crimson)'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - v)}" transform="rotate(-90 37 37)"/><text x="37" y="42" text-anchor="middle" font-size="15" font-weight="800" fill="var(--ink)" font-family="Manrope,sans-serif">${pct == null ? '—' : Math.round(v * 100) + '%'}</text></svg>`;
  }
  function srcPill(q) {
    const s = q.src || { k: 'trial' };
    if (s.k === 'past') return '<span class="pill exam" title="' + esc(T3('سؤال من اختبار سابق أضافه فريق الأكاديمية', 'A past-exam question added by the academy team', '学院团队添加的真题')) + '">★ ' + esc(s.note || T3('اختبار سابق', 'Past exam', '真题')) + (s.year ? ' · ' + N(s.year) : '') + '</span>';
    if (s.k === 'trial' && s.by === 'academy') return '<span class="pill trial" title="' + esc(t('trialNote')) + '">◇ ' + T3('من فريق الأكاديمية', 'By the academy team', '学院团队') + '</span>';
    if (s.k === 'trial') return '<span class="pill trial" title="' + esc(t('trialNote')) + '">◇ ' + t('trialQ') + '</span>';
    const ex = EXAMS[s.exam] || {};
    const label = L(ex.name) || s.exam;
    const cls = ex.kind === 'official' || ex.kind === 'mock' ? 'off' : 'exam';
    return '<span class="pill ' + cls + '" title="' + esc(L(ex.note) || '') + '">★ ' + esc(label) + (s.n ? ' · ' + t('qNo') + ' ' + N(s.n) : '') + '</span>';
  }
  function diffPill(q) { const d = q.d || 2; return '<span class="pill" title="' + esc(T3('تقدير داخلي للصعوبة من المنصة، وليس تصنيفًا رسميًا', 'Our own estimate of difficulty, not an official rating', '平台内部难度评估，非官方')) + '">' + ['', '●○○ ' + t('easy'), '●●○ ' + t('medium'), '●●● ' + t('hard'), '◆ ' + T3('تحدٍّ', 'Challenge', '挑战')][d] + '</span>'; }
  function topicPill(q) { const l = CUR.lessonById[q.l]; return l ? '<a class="pill" href="#/lesson/' + l.id + '" style="text-decoration:none">' + esc(L(l.title)) + '</a>' : ''; }

  function optText(o, q) { return R(L(o), ctxOf(q)); }
  function qStem(q) {
    const ctx = ctxOf(q);
    if (q.s === 'chinese') {
      let h = '<div class="zh" lang="zh" style="font-size:19px">' + R(q.q.zh, 'none') + '</div>';
      if (q.passage) h = '<div class="card zh" lang="zh" style="background:var(--card-2);box-shadow:none;margin-bottom:12px;font-size:16.5px;line-height:2">' + R(L(window.PASSAGES[q.passage]), 'none') + '</div>' + h;
      if (prefs.lang !== 'zh' && (q.q[prefs.lang] || q.q.en)) h += '<details class="lang-orig"><summary>' + (prefs.lang === 'ar' ? 'الترجمة' : 'Translation') + '</summary><div>' + R(q.q[prefs.lang] || q.q.en, 'none') + '</div></details>';
      return h;
    }
    let h = R(L(q.q), ctx);
    if (q.img) { const u = /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(q.img) ? q.img : ''; h += '<img class="q-img" alt="' + (prefs.lang === 'ar' ? 'شكل السؤال' : prefs.lang === 'zh' ? '题目配图' : 'Figure for the question') + '"' + (u ? ' src="' + u + '"' : ' data-qimg="' + esc(q.id) + '" hidden') + '>'; if (!u) setTimeout(qImgs, 0); }
    if (q.g && window.MEEP_GRAPH) h += '<div class="qg" dir="ltr">' + MEEP_GRAPH(q.g, prefs.lang) + '</div>';
    if (q.fig) h += '<div style="margin:12px 0;max-width:420px">' + (window.FIGS && FIGS[q.fig] ? FIGS[q.fig](prefs.lang) : '') + '</div>';
    if (prefs.lang !== 'en' && q.q.en && q.src && q.src.k !== 'trial') h += '<details class="lang-orig"><summary>' + (prefs.lang === 'ar' ? 'النص الأصلي (English)' : 'Original (English)') + '</summary><div dir="ltr">' + MathR.renderText(q.q.en, { lang: 'en', ctx }) + '</div></details>';
    return h;
  }
  function solHTML(q) {
    const ctx = q.s === 'chinese' ? 'none' : ctxOf(q);
    const e = L(q.e) || '';
    const lines = e.split('\n').filter(Boolean);
    const body = lines.length > 1 ? '<ol class="steps">' + lines.map(x => '<li>' + R(x, ctx) + '</li>').join('') + '</ol>' : '<p>' + R(e, ctx) + '</p>';
    const L8 = 'ABCDEFGH';
    return '<div class="sol"><h4>✦ ' + t('solution') + ' — ' + t('answer') + ': <span style="font-family:var(--font-en)">' + L8[q.a] + '</span></h4>' + body +
      (q.src && q.src.k === 'trial' ? '<p class="muted" style="font-size:13px;margin-top:10px">◇ ' + t('trialNote') + '</p>' : '') + ideaLink(q) + '</div>';
  }
  function ideaLink(q) {
    const c = q.k && LESSON_CONTENT[q.l]; const x = c && (c.sec || []).find(z => z.k === q.k); if (!x) return '';
    const ar = prefs.lang === 'ar', zh = prefs.lang === 'zh';
    return '<a class="idea-link" href="#/lesson/' + q.l + '?k=' + q.k + '">📖 ' + (ar ? 'فكرة هذا السؤال مشروحة في الدرس: ' : zh ? '本题思路在课程中讲解：' : 'This idea is explained in the lesson: ') + '<b>' + R(L(x.t), ctxOf(q)) + '</b> ' + (ar ? '←' : '→') + '</a>';
  }

  /* interactive question card. opts: {onAnswer, num, mock:{sel, onSelect}, review} */
  function qImgs() { $$('img[data-qimg]').forEach(im => { const id = im.dataset.qimg; im.removeAttribute('data-qimg'); if (window.MEEP_CLOUD && MEEP_CLOUD.img) MEEP_CLOUD.img(id).then(u => { if (u && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(u)) { im.src = u; im.hidden = false; } }); }); }
  function questionCard(q, o) {
    o = o || {};
    const L8 = 'ABCDEFGH', t0 = Date.now(), E = window.MEEP_ENGINE;
    const el = document.createElement('div');
    el.className = 'qcard';
    el.dataset.id = q.id;
    const tools = o.mock ? '' : '<span class="qtools">' +
      (E ? '<button type="button" class="qt-b qt-save' + (E.isSaved(q.id) ? ' on' : '') + '" title="' + esc(T3('احفظ السؤال', 'Save question', '收藏题目')) + '" aria-label="' + esc(T3('احفظ السؤال', 'Save question', '收藏题目')) + '" aria-pressed="' + (E.isSaved(q.id) ? 'true' : 'false') + '">' + ICO('bookmark') + '</button>' +
        '<button type="button" class="qt-b qt-note" title="' + esc(T3('ملاحظتي', 'My note', '我的笔记')) + '" aria-label="' + esc(T3('ملاحظتي', 'My note', '我的笔记')) + '">' + ICO('note') + '</button>' : '') +
      '<button type="button" class="qt-b qt-report" title="' + esc(T3('بلّغ عن خطأ في السؤال', 'Report a problem', '报告题目问题')) + '" aria-label="' + esc(T3('بلّغ عن خطأ في السؤال', 'Report a problem', '报告题目问题')) + '">' + ICO('flag') + '</button>' +
      '<button type="button" class="qt-b asst-ask" title="' + esc(t('askAssistant')) + '">' + ICO('spark') + '<span>' + t('askAssistant') + '</span></button></span>';
    el.innerHTML = `<div class="qhead"><span class="qnum">${N(o.num || '•')}</span>${srcPill(q)}${topicPill(q)}${diffPill(q)}${tools}</div>
      ${o.reason ? '<div class="q-why">' + ICO('route') + '<span>' + esc(o.reason) + '</span></div>' : ''}
      <div class="qtext">${qStem(q)}</div>
      <div class="opts">${q.o.map((op, i) => '<button class="opt" data-i="' + i + '"><span class="L">' + L8[i] + '</span><span class="' + (q.s === 'chinese' ? 'zh' : '') + '">' + optText(op, q) + '</span></button>').join('')}</div>
      <div class="qfoot"></div>`;
    const opts = $$('.opt', el), foot = $('.qfoot', el);
    const ab = $('.asst-ask', el); if (ab) ab.onclick = () => window.Assistant && Assistant.openFor(q, el._sel);
    const sb = $('.qt-save', el); if (sb) sb.onclick = () => { const on = E.toggleSave(q.id); sb.classList.toggle('on', !!on); sb.setAttribute('aria-pressed', on ? 'true' : 'false'); toast(on ? T3('حُفظ في «أسئلتي المحفوظة»', 'Saved to “My saved questions”', '已收藏') : T3('أُزيل من المحفوظات', 'Removed from saved', '已取消收藏')); };
    const nbt = $('.qt-note', el); if (nbt) nbt.onclick = () => noteBox(el, 'q:' + q.id);
    const rb = $('.qt-report', el); if (rb) rb.onclick = () => reportBox(el, q);
    if (o.mock) {
      if (o.mock.sel != null) opts[o.mock.sel].classList.add('sel');
      opts.forEach(b => b.onclick = () => { opts.forEach(x => x.classList.remove('sel')); b.classList.add('sel'); o.mock.onSelect(+b.dataset.i); });
      return el;
    }
    if (o.review) {
      opts.forEach(b => b.disabled = true);
      opts[q.a].classList.add('ok');
      if (o.review.sel != null && o.review.sel !== q.a) opts[o.review.sel].classList.add('no');
      foot.innerHTML = solHTML(q); after(q, foot);
      return el;
    }
    function after(q, foot) { if (window.MEEP_QX) MEEP_QX(el, q, foot, o); }
    if (window.MEEP_HINTS) MEEP_HINTS(el, q, foot);
    let done = false;
    opts.forEach(b => b.onclick = () => {
      if (done) return; done = true;
      const i = +b.dataset.i, ok = i === q.a; el._sel = i;
      opts.forEach(x => x.disabled = true);
      b.classList.add(ok ? 'ok' : 'no', 'pick'); opts[q.a].classList.add('ok');
      recordAnswer(q, ok, { sel: i, ms: Date.now() - t0, review: !!o.srs }); o.wrong = !ok;
      foot.innerHTML = '<div style="margin-top:14px"><span class="verdict ' + (ok ? 'ok' : 'no') + '">' + (ok ? ICO('check') + ' ' + t('correct') : ICO('x') + ' ' + t('wrong')) + '</span></div>' + solHTML(q); after(q, foot);
      if (o.onAnswer) o.onAnswer(ok);
    });
    return el;
  }

  const T3 = (a, e, z) => prefs.lang === 'ar' ? a : prefs.lang === 'zh' ? z : e;
  function noteBox(el, key) {
    const E = window.MEEP_ENGINE; let box = $('.q-note', el);
    if (box) { box.remove(); return; }
    box = document.createElement('div'); box.className = 'q-note';
    box.innerHTML = '<label>' + ICO('note') + ' ' + T3('ملاحظتي على هذا السؤال (تُحفظ تلقائيًا)', 'My note on this question (saved automatically)', '我的笔记（自动保存）') + '<textarea rows="3" maxlength="4000"></textarea></label>';
    const ta = $('textarea', box); ta.value = E.note(key);
    let tm = null; ta.oninput = () => { clearTimeout(tm); tm = setTimeout(() => E.setNote(key, ta.value), 400); };
    el.appendChild(box); ta.focus();
  }
  function reportBox(el, q) {
    let box = $('.q-report', el);
    if (box) { box.remove(); return; }
    box = document.createElement('div'); box.className = 'q-report';
    const kinds = [['answer', T3('الإجابة الصحيحة خاطئة', 'The marked answer is wrong', '答案有误')], ['text', T3('خطأ في نص السؤال أو الترجمة', 'Error in the text or translation', '题干或翻译有误')], ['solution', T3('الشرح غير واضح أو خاطئ', 'The explanation is unclear or wrong', '解析不清或有误')], ['other', T3('أخرى', 'Other', '其他')]];
    box.innerHTML = '<b>' + T3('بلاغ عن السؤال ', 'Report question ', '报告题目 ') + esc(q.id) + '</b><div class="seg">' + kinds.map((k, i) => '<button type="button" data-k="' + k[0] + '" class="' + (i ? '' : 'on') + '">' + esc(k[1]) + '</button>').join('') + '</div><textarea rows="2" maxlength="1000" placeholder="' + esc(T3('اشرح المشكلة باختصار', 'Describe the problem briefly', '简要说明问题')) + '"></textarea><div class="row"><button type="button" class="btn sm">' + T3('أرسل البلاغ', 'Send report', '提交') + '</button><span class="muted r-msg"></span></div>';
    let kind = 'answer';
    $$('.seg button', box).forEach(b => b.onclick = () => { kind = b.dataset.k; $$('.seg button', box).forEach(x => x.classList.toggle('on', x === b)); });
    $('.btn', box).onclick = () => {
      const rec = { id: q.id, kind, text: $('textarea', box).value.trim().slice(0, 1000), lang: prefs.lang, ts: Date.now() };
      const msg = $('.r-msg', box);
      const send = window.MEEP_ADMIN_API && MEEP_ADMIN_API.report ? MEEP_ADMIN_API.report(rec) : Promise.reject(new Error('offline'));
      send.then(() => { msg.textContent = T3('وصل البلاغ، شكرًا لك.', 'Report received, thank you.', '已收到，谢谢。'); }, () => {
        const pend = safeGet('meep:reports') || []; pend.push(rec); safeSet('meep:reports', pend.slice(-50));
        msg.textContent = T3('حُفظ البلاغ على جهازك وسيُرسل عند توفر الاتصال بالخادم.', 'Saved on this device; it will be sent when the server is reachable.', '已保存在本机，联网后发送。');
      });
      $('.btn', box).disabled = true;
    };
    el.appendChild(box);
  }

  /* ----------------------------------------------------------------------- views */
  function vHome(v) {
    const lv = levelInfo(), st = streak();
    let solved = 0, correct = 0; Object.values(D.ans).forEach(r => { solved++; correct += r[0]; });
    const mins = Object.values(D.act).reduce((s, a) => s + (a.m || 0), 0);
    const counts = bankCounts();
    v.innerHTML = `
      <section class="hero">
        <div class="row" style="justify-content:space-between;position:relative">
          <div>
            <div style="opacity:.85;font-weight:700">${t('welcome')}، ${esc(user.name)} 👋</div>
            <h1>${t('heroTitle')}</h1>
            <p>${t('heroSub')}</p>
          </div>
        </div>
        <div class="stats">
          <div><b>${N(counts.total)}</b>${t('totalQ')}</div>
          <div><b>${N(counts.exam)}</b>${t('examSourced')}</div>
          <div><b>${N(counts.trial)}</b>${t('trialMade')}</div>
          <div><b>${N(counts.sims)}</b>${t('interactiveCount')}</div>
        </div>
      </section>
      ${contHtml()}
      <a class="card place-cta" href="#/placement"><span class="ic">🎯</span><span><b>${L({ ar: 'اختبار تحديد المستوى المجاني — 10 أسئلة', en: 'Free placement test — 10 questions', zh: '免费水平测试 — 10道题' })}</b><small>${L({ ar: 'رياضيات أو لغة صينية · نتيجة فورية وخطة مذاكرة مقترحة', en: 'Math or Chinese · instant result and a suggested study plan', zh: '数学或中文 · 即时出分并推荐学习计划' })}</small></span><span class="btn gold sm">${L({ ar: 'ابدأ', en: 'Start', zh: '开始' })}</span></a>
      <div class="grid g4" style="margin-top:18px">
        <div class="card kpi"><span class="l">${t('level')} ${N(lv.lv)}</span><span class="v">${lv.name}</span><div class="bar"><i style="width:${lv.pct * 100}%"></i></div><span class="l">${N(lv.xp)} ${t('xp')}</span></div>
        <div class="card kpi"><span class="l">${t('solved')}</span><span class="v">${N(solved)}</span><span class="l">${t('accuracy')}: ${solved ? N(Math.round(correct / solved * 100)) + '%' : '—'}</span></div>
        <div class="card kpi"><span class="l">${t('streak')}</span><span class="v">🔥 ${N(st)}</span><span class="l">${t('questionsToday')}: ${N((D.act[today()] || {}).q || 0)}</span></div>
        <div class="card kpi"><span class="l">${t('studyTime')}</span><span class="v">${N(Math.floor(mins / 60))}${t('hoursShort')} ${N(mins % 60)}${t('minutesShort')}</span><span class="l">${t('lessonsDone')}: ${N(Object.keys(D.les).length)}</span></div>
      </div>
      <div class="sec-h"><h2>${t('subjects')}</h2><span class="muted">${t('syllabusNote')}</span></div>
      <div class="grid g4">${CUR.subjects.map(subjCard).join('')}</div>
      <div class="grid g2" style="margin-top:18px">
        <div class="card"><h3>${t('todayTasks')}</h3><div id="todayTasks"></div></div>
        <div class="card"><h3>${t('dailyActivity')}</h3>${heatmap()}<div class="muted" style="font-size:13px;margin-top:8px">${t('weekly')}: ${N(weekCount())} ${t('questions')}</div></div>
      </div>`;
    renderTodayTasks($('#todayTasks'));
  }
  function weekCount() { let s = 0; const d = new Date(); for (let i = 0; i < 7; i++) { const k = d.toISOString().slice(0, 10); s += (D.act[k] || {}).q || 0; d.setDate(d.getDate() - 1); } return s; }
  function subjCard(s) {
    const st = subjectStats(s.id);
    return `<a class="card subj-card" href="#/subject/${s.id}">
      <div class="row" style="justify-content:space-between"><span class="sym" style="background:${s.color}">${ICO(s.ico)}</span>${ring(st.lessons ? st.lessonsDone / st.lessons : 0, s.color)}</div>
      <h3>${L(s.name)}</h3>
      <div class="muted" style="font-size:14px">${N(st.lessons)} ${t('lessons')} · ${N(st.total)} ${t('questions')}</div>
      <div class="bar"><i style="width:${st.total ? st.attempted / st.total * 100 : 0}%;background:${s.color}"></i></div>
    </a>`;
  }
  function heatmap() {
    const days = 18 * 7, d = new Date(); d.setDate(d.getDate() - days + 1);
    while (d.getDay() !== 6) d.setDate(d.getDate() - 1);
    let h = '<div class="heat" aria-label="activity">';
    const end = new Date();
    while (d <= end) {
      const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const a = D.act[k] || {}; const v = (a.q || 0) + (a.l || 0) * 5 + Math.floor((a.m || 0) / 5);
      const l = v === 0 ? 0 : v < 5 ? 1 : v < 15 ? 2 : v < 35 ? 3 : 4;
      h += '<i data-l="' + l + '" title="' + k + ': ' + (a.q || 0) + ' Q, ' + (a.m || 0) + ' min"></i>';
      d.setDate(d.getDate() + 1);
    }
    return h + '</div>';
  }
  function renderTodayTasks(box) {
    let tasks = [];
    if (D.plan) { const day = planDayIndex(); if (day >= 0 && day < D.plan.days.length) tasks = D.plan.days[day].tasks.map((x, i) => Object.assign({ key: day + ':' + i }, x)); }
    if (!tasks.length) {
      // recommended: next unfinished lessons + weak practice
      const rec = [];
      const mine = window.MEEP_UI ? MEEP_UI.mySubjects() : CUR.subjects.map(s => s.id);
      CUR.subjects.filter(s => mine.includes(s.id)).forEach(s => { const l = s.units.flatMap(u => u.lessons).find(l => !D.les[l.id]); if (l) rec.push({ type: 'lesson', id: l.id }); });
      rec.push({ type: 'practice', s: mine[0] || 'math', n: 10 });
      tasks = rec.slice(0, 5).map((x, i) => Object.assign({ key: 'rec:' + i }, x));
      box.insertAdjacentHTML('beforebegin', '<div class="muted" style="font-size:13px;margin-bottom:6px">' + t('recommended') + ' · <a href="#/plan">' + t('planTitle') + '</a></div>');
    }
    box.innerHTML = tasks.map(taskRow).join('');
    bindTasks(box);
  }
  function taskLabel(x) {
    if (window.MEEP_PLAN && (x.type === 'adaptive' || x.type === 'night' || (x.type === 'review' && !x.s) || (x.type === 'mock' && x.short))) { const tl = MEEP_PLAN.TL(x); return tl ? tl[0] + ' ' + esc(tl[1]) : ''; }
    if (x.type === 'lesson') { const l = CUR.lessonById[x.id]; return l ? '📘 ' + L(SUBJ[l.s].name) + ' — ' + L(l.title) : ''; }
    if (x.type === 'practice') return '✍️ ' + t('randomPractice') + ': ' + L(SUBJ[x.s].name) + (x.l ? ' — ' + L(CUR.lessonById[x.l].title) : '') + ' (' + N(x.n) + ')';
    if (x.type === 'mock') return '⏱ ' + t('mocks') + ': ' + L(SUBJ[x.s].name);
    if (x.type === 'review') return '🔁 ' + (prefs.lang === 'ar' ? 'مراجعة الأخطاء' : prefs.lang === 'zh' ? '错题复习' : 'Review mistakes') + ': ' + L(SUBJ[x.s].name);
    return '';
  }
  function taskHref(x) {
    if (window.MEEP_PLAN && (x.type === 'adaptive' || x.type === 'night' || (x.type === 'review' && !x.s) || (x.type === 'mock' && x.short))) { const tl = MEEP_PLAN.TL(x); return tl ? tl[2] : '#/home'; }
    if (x.type === 'lesson') return '#/lesson/' + x.id;
    if (x.type === 'practice') return '#/practice?s=' + x.s + (x.l ? '&l=' + x.l : '') + '&n=' + x.n;
    if (x.type === 'mock') return '#/mocks';
    if (x.type === 'review') return '#/practice?s=' + x.s + '&wrong=1&n=15';
    return '#/home';
  }
  function taskDone(x) {
    if (x.type === 'lesson') return !!D.les[x.id];
    return !!(D.plan && D.plan.done && D.plan.done[x.key]);
  }
  function taskRow(x) {
    const dn = taskDone(x);
    return '<div class="task ' + (dn ? 'done' : '') + '" data-k="' + x.key + '"><button class="chk" aria-label="' + t('taskDone') + '">' + (dn ? '✓' : '') + '</button><a class="tt" href="' + taskHref(x) + '" style="color:inherit;text-decoration:none">' + taskLabel(x) + '</a><a class="btn sm ghost" href="' + taskHref(x) + '">' + t('go') + '</a></div>';
  }
  function bindTasks(box) {
    $$('.task .chk', box).forEach(b => b.onclick = () => {
      const k = b.parentElement.dataset.k; if (!D.plan) return;
      D.plan.done = D.plan.done || {}; D.plan.done[k] = !D.plan.done[k]; saveData();
      b.parentElement.classList.toggle('done', !!D.plan.done[k]); b.textContent = D.plan.done[k] ? '✓' : '';
    });
  }

  function vSubject(sid, v) {
    v = v || $('#view');
    const s = SUBJ[sid]; if (!s) return vHome(v);
    const st = subjectStats(sid);
    v.innerHTML = `
      <div class="crumbs"><a href="#/home">${t('home')}</a> / ${L(s.name)}</div>
      <div class="subj-head"><span class="sym" style="background:${s.color}">${ICO(s.ico)}</span><div><h1 style="margin:0">${L(s.name)}</h1><div class="muted">${L(s.desc)}</div></div></div>
      ${(() => { const x = contItems().find(c => c.s.id === sid); if (!x) return ''; const ar = prefs.lang === 'ar', zh = prefs.lang === 'zh'; return '<a class="cont-item cont-one" href="#/lesson/' + x.l.id + '" style="--c:' + s.color + '"><span class="sym">📍</span><span class="tx"><small>' + (x.next ? (ar ? 'الدرس التالي لك' : zh ? '你的下一课' : 'Your next lesson') : (ar ? 'وقفت هنا' : zh ? '你停在这里' : 'You stopped here')) + ' · ' + t('lesson') + ' ' + lessonNum(s, x.l) + '</small><b>' + L(x.l.title) + '</b>' + (!x.next && x.p > .03 ? '<em>' + (x.sec ? esc(secName(x.sec, x.l.id)) + ' · ' : '') + N(Math.round(x.p * 100)) + '%</em>' : '') + '</span><span class="go">' + (ar ? 'كمّل ←' : zh ? '继续 →' : 'Continue →') + '</span></a>'; })()}
      <div class="grid g4" style="margin-bottom:22px">
        <div class="card kpi"><span class="l">${t('lessonsDone')}</span><span class="v">${N(st.lessonsDone)} / ${N(st.lessons)}</span></div>
        <div class="card kpi"><span class="l">${t('solved')}</span><span class="v">${N(st.attempted)} / ${N(st.total)}</span></div>
        <div class="card kpi"><span class="l">${t('accuracy')}</span><span class="v">${st.acc == null ? '—' : N(Math.round(st.acc * 100)) + '%'}</span></div>
        <div class="card kpi" style="justify-content:center;gap:8px"><a class="btn" href="#/practice?s=${sid}&n=10">✍️ ${t('randomPractice')}</a><a class="btn ghost" href="#/bank?s=${sid}">❖ ${t('bank')}</a><a class="btn ghost" href="#/review?s=${sid}">🌙 ${prefs.lang === 'ar' ? 'مراجعة ليلة الاختبار' : prefs.lang === 'zh' ? '考前复习' : 'Exam-night review'}</a></div>
      </div>
      ${s.examInfo ? '<div class="callout ex" style="margin-bottom:20px"><span class="ic">ℹ️</span><div>' + R(L(s.examInfo), 'none') + '</div></div>' : ''}
      ${s.units.map((u, ui) => `
        <section class="unit">
          <div class="unit-h"><span class="no">${t('unit')} ${N(ui + 1)}</span><h2 style="margin:0;font-size:20px">${L(u.title)}</h2>${u.track ? '<span class="pill">' + t('track_' + u.track) + '</span>' : ''}</div>
          <div class="lessons">${u.lessons.map((l, li) => { const ls = lessonStats(l.id); return `
            <a class="lcard ${D.les[l.id] ? 'done' : ''} ${(() => { const x = contItems().find(c => c.s.id === sid); return x && x.l.id === l.id ? 'here' : ''; })()}" href="#/lesson/${l.id}">
              <span class="muted" style="font-size:12px;font-weight:700">${t('lesson')} ${N(ui + 1)}.${N(li + 1)}</span>
              <b>${L(l.title)}</b>
              <div class="meta">${l.sim ? '<span>◉ ' + t('interactive').split('—')[0].trim() + '</span>' : ''}<span>${N(ls.total)} ${t('questions')}</span>${ls.acc != null ? '<span>· ' + N(Math.round(ls.acc * 100)) + '%</span>' : ''}</div>
              <div class="bar"><i style="width:${ls.total ? ls.attempted / ls.total * 100 : 0}%;background:${s.color}"></i></div>
            </a>`; }).join('')}</div>
        </section>`).join('')}`;
  }

  function vLesson(lid, v, params) {
    v = v || $('#view');
    const focusK = params && params.get ? params.get('k') : '';
    const l = CUR.lessonById[lid]; if (!l) return vHome(v);
    if (window.MEEP_CLOUD) MEEP_CLOUD.lesson(lid);
    const s = SUBJ[l.s], u = CUR.unitById[l.u];
    const c = LESSON_CONTENT[lid] || {};
    const ctx = l.ctx || SUBJ_CTX[l.s];
    const list = c.ki ? (c.ki[prefs.lang] || c.ki.en || []) : [];
    const allL = s.units.flatMap(x => x.lessons); const idx = allL.indexOf(l);
    const qs = BANK.filter(q => q.l === lid);
    const sec = [];
    const atPrev = (D.at || {})[l.s];
    const resumeP = !focusK && atPrev && atPrev.l === lid && !D.les[lid] && atPrev.p > .03 ? atPrev.p : 0, resumeSec = resumeP ? atPrev.sec : '';
    markAt(lid);
    v.innerHTML = `
      <div class="crumbs"><a href="#/home">${t('home')}</a> / <a href="#/subject/${s.id}">${L(s.name)}</a> / ${L(u.title)}</div>
      <div class="lesson">
        <div class="lesson-body">
          <div class="row" style="gap:8px;margin-bottom:6px"><span class="pill" style="background:${s.color};color:#fff;border:0">${L(s.name)}</span><span class="pill">${L(u.title)}</span><span class="sec-tag">${ICO('book')}${MEEP_FOUNDER.sec('series', prefs.lang)}</span>${D.les[lid] ? '<span class="pill ok">✓ ' + t('done') + '</span>' : ''}<a class="pill" href="#/tri?s=${s.id}&m=l&l=${lid}" style="text-decoration:none;border-color:var(--gold);font-weight:700">🌐 ${prefs.lang === 'ar' ? 'عربي + English' : prefs.lang === 'zh' ? '阿英对照' : 'Arabic + English'}</a></div>
          <h1>${L(l.title)}</h1>
          ${c.lead ? '<p class="lead">' + R(L(c.lead), ctx) + '</p>' : ''}
          ${list.length ? '<div class="card" id="s-ki"><h3>✦ ' + t('keyIdeas') + '</h3><ul class="ki">' + list.map(x => '<li>' + R(x, ctx) + '</li>').join('') + '</ul></div>' : ''}
          ${c.f && c.f.length ? '<div class="card" id="s-f"><h3>∑ ' + t('formulas') + '</h3><div class="formula">' + c.f.map(f => '<div class="f">' + MathR.renderMath(f.m, { lang: prefs.lang, digits: prefs.digits, ctx: f.ctx || ctx }) + (f.l ? '<small>' + esc(L(f.l)) + '</small>' : '') + '</div>').join('') + '</div></div>' : ''}
          ${l.sim && window.SIMS && SIMS[l.sim] ? '<div class="card" id="s-sim"><h3>◉ ' + t('interactive') + '</h3><div id="simMount"></div></div>' : ''}
          ${c.ex ? '<div class="card" id="s-ex"><h3>✎ ' + t('example') + '</h3><div class="callout ex"><span class="ic">❓</span><div>' + R(L(c.ex.q), ctx) + '</div></div><div style="margin-top:12px">' + exSteps(L(c.ex.s), ctx) + '</div></div>' : ''}
          ${lsecHTML(lid, c, ctx, s)}
          ${c.extra ? '<div class="card">' + (typeof c.extra === 'function' ? c.extra(prefs.lang) : R(L(c.extra), ctx)) + '</div>' : ''}
          ${c.tip || c.trap ? '<div class="grid g2" style="margin-bottom:16px">' + (c.tip ? '<div class="callout tip"><span class="ic">💡</span><div><b>' + t('tip') + '</b><br>' + R(L(c.tip), ctx) + '</div></div>' : '') + (c.trap ? '<div class="callout trap"><span class="ic">⚠️</span><div><b>' + t('trap') + '</b><br>' + R(L(c.trap), ctx) + '</div></div>' : '') + '</div>' : ''}
          <div class="card" id="s-q"><div class="row" style="justify-content:space-between"><h3 style="margin:0">✍️ ${t('lessonQuiz')}</h3><span class="muted">${N(qs.length)} ${t('questions')}</span></div><div id="lq" style="margin-top:14px"></div></div>
          <div class="row" style="justify-content:space-between;margin-top:8px">
            ${idx > 0 ? '<a class="btn ghost" href="#/lesson/' + allL[idx - 1].id + '">' + (prefs.lang === 'ar' ? '→ ' : '← ') + L(allL[idx - 1].title) + '</a>' : '<span></span>'}
            <button class="btn gold" id="doneBtn">${t('markDone')}</button>
            ${idx < allL.length - 1 ? '<a class="btn ghost" href="#/lesson/' + allL[idx + 1].id + '">' + L(allL[idx + 1].title) + (prefs.lang === 'ar' ? ' ←' : ' →') + '</a>' : '<span></span>'}
          </div>
        </div>
        <aside class="toc card">
          <b>${L(l.title)}</b>
          <div style="margin-top:8px">
            ${list.length ? '<a href="#" data-go="s-ki">✦ ' + t('keyIdeas') + '</a>' : ''}
            ${c.f ? '<a href="#" data-go="s-f">∑ ' + t('formulas') + '</a>' : ''}
            ${l.sim ? '<a href="#" data-go="s-sim">◉ ' + t('interactive') + '</a>' : ''}
            ${c.ex ? '<a href="#" data-go="s-ex">✎ ' + t('example') + '</a>' : ''}
            ${(c.sec || []).map((x, i) => '<a href="#" data-go="k-' + x.k + '" class="tsec">' + N(i + 1) + '. ' + R(L(x.t), ctx) + '</a>').join('')}
            <a href="#" data-go="s-q">✍️ ${t('lessonQuiz')}</a>
          </div>
          <div style="margin-top:14px">${ring(lessonStats(lid).acc, s.color)}</div>
          <a class="btn sm" style="margin-top:10px" href="#/practice?s=${s.id}&l=${lid}&n=${Math.min(15, qs.length)}">${t('practiceThese')}</a>
          <button type="button" class="btn ghost sm" id="asstLesson" style="margin-top:8px;width:100%;justify-content:center">🤖 ${t('askAssistant')}</button>
        </aside>
      </div>`;
    $('#asstLesson', v).onclick = () => window.Assistant && Assistant.openForLesson(lid);
    $$('[data-go]', v).forEach(a => a.onclick = e => { e.preventDefault(); const el = document.getElementById(a.dataset.go); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    if (l.sim && window.SIMS && SIMS[l.sim]) { const m = $('#simMount'); const api = { lang: prefs.lang, t, R: (x, c2) => Rtag(x, c2 || ctx), N, L }; cleanup = SIMS[l.sim].mount(m, api) || null; }
    mountLsims(v, ctx);
    if (focusK) setTimeout(() => { const el = document.getElementById('k-' + focusK); if (el) { el.scrollIntoView({ block: 'start' }); el.classList.add('lsec-hit'); setTimeout(() => el.classList.remove('lsec-hit'), 2600); } }, 60);
    // quiz: first 5 (prefer exam questions first)
    const pick = qs.slice().sort((a, b) => (a.src && a.src.k !== 'trial' ? 0 : 1) - (b.src && b.src.k !== 'trial' ? 0 : 1)).slice(0, 5);
    const box = $('#lq');
    if (!pick.length) box.innerHTML = '<p class="muted">—</p>';
    pick.forEach((q, i) => { const c2 = questionCard(q, { num: i + 1 }); c2.style.marginBottom = '12px'; box.appendChild(c2); });
    if (qs.length > 5) box.insertAdjacentHTML('beforeend', '<a class="btn ghost" href="#/practice?s=' + s.id + '&l=' + lid + '&n=' + Math.min(20, qs.length) + '">' + t('practiceThese') + ' (' + N(qs.length) + ')</a>');
    $('#doneBtn').onclick = () => { if (!D.les[lid]) { D.les[lid] = Date.now(); act('l'); markAt(lid, { p: 1 }); } toast('✓ ' + t('done')); $('#doneBtn').disabled = true; };
    if (D.les[lid]) $('#doneBtn').disabled = true;
    // يرجع الطالب لنفس المكان داخل الدرس
    if (resumeP) {
      lessonRestoring = true;
      const go = () => { const max = document.documentElement.scrollHeight - innerHeight, y = Math.round(resumeP * max); if (Math.abs(scrollY - y) > 40) scrollTo(0, y); };
      [80, 450, 1200].forEach(ms => setTimeout(go, ms));
      setTimeout(() => { lessonRestoring = false; }, 1500);
      setTimeout(() => toast('↩ ' + (prefs.lang === 'ar' ? 'رجعناك لمكان توقفك' : prefs.lang === 'zh' ? '已回到你停下的位置' : 'Back where you stopped') + (resumeSec ? ': ' + secName(resumeSec, lid) : '')), 500);
    }
  }
  // شروح تفصيلية لكل فكرة في الدرس: كل سؤال في البنك يشير إلى قسمه (q.k)
  function lsecHTML(lid, c, ctx, s) {
    if (!c.sec || !c.sec.length) return '';
    const ar = prefs.lang === 'ar', zh = prefs.lang === 'zh';
    return '<h2 class="lsec-h">📖 ' + (ar ? 'الشرح التفصيلي — كل أفكار الأسئلة' : zh ? '详细讲解——题目涉及的全部思路' : 'In depth — every idea used in the questions') + '</h2>' + c.sec.map((x, i) => {
      const n = BANK.filter(q => q.l === lid && q.k === x.k).length;
      const fig = x.fig ? '<div class="lfig">' + x.fig(prefs.lang) + '</div>' : '';
      const sim = x.sim && window.SIMS && SIMS[x.sim] ? '<div class="lsim-wrap"><div class="lsim-t">◉ ' + (ar ? 'جرّب بنفسك' : zh ? '动手试一试' : 'Try it yourself') + '</div><div class="lsim" data-sim="' + x.sim + '"></div></div>' : '';
      const ex = (x.ex || []).map(e => '<div class="lsec-ex"><div class="callout ex"><span class="ic">✎</span><div>' + R(L(e.q), ctx) + '</div></div><div style="margin-top:10px">' + exSteps(L(e.s), ctx) + '</div></div>').join('');
      const link = n ? '<a class="btn sm ghost lsec-go" href="#/practice?s=' + s.id + '&l=' + lid + '&k=' + x.k + '&n=' + Math.min(10, n) + '">✍️ ' + (ar ? 'تدرّب على أسئلة هذه الفكرة' : zh ? '练习这一思路的题目' : 'Practise this idea') + ' (' + N(n) + ')</a>' : '';
      return '<div class="card lsec" id="k-' + x.k + '"><h3><span class="lsec-n" style="background:' + s.color + '">' + N(i + 1) + '</span> ' + R(L(x.t), ctx) + '</h3>' +
        (x.p || []).map(p => '<p>' + R(L(p), ctx) + '</p>').join('') + fig + sim + ex + link + '</div>';
    }).join('');
  }
  function mountLsims(v, ctx) {
    const boxes = $$('.lsim', v); if (!boxes.length) return;
    const cls = [], prev = cleanup;
    const api = { lang: prefs.lang, t, R: (x, c2) => Rtag(x, c2 || ctx), N, L };
    const mount = b => { if (b.dataset.on) return; b.dataset.on = 1; try { const f = SIMS[b.dataset.sim].mount(b, api); if (f) cls.push(f); } catch (e) { console.error(e); } };
    let io = null;
    if ('IntersectionObserver' in window) { io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); mount(e.target); } }), { rootMargin: '400px' }); boxes.forEach(b => io.observe(b)); }
    else boxes.forEach(mount);
    cleanup = () => { if (prev) try { prev(); } catch (e) { } if (io) io.disconnect(); cls.forEach(f => { try { f(); } catch (e) { } }); };
  }
  // sims build their read-outs with a few tags; render only the text between them
  function Rtag(x, ctx) { return String(x).split(/(<\/?(?:b|br|span|i|small|div|em|sub|sup)\b[^>]*>)/).map((g, i) => i % 2 ? g : R(g, ctx)).join(''); }
  function exSteps(s, ctx) {
    const lines = (s || '').split('\n').filter(Boolean);
    return '<b>' + t('stepByStep') + '</b><ol class="steps" style="list-style:none;padding:0;display:grid;gap:8px;margin-top:8px">' + lines.map((x, i) => '<li style="display:flex;gap:10px"><span class="pill" style="height:fit-content">' + N(i + 1) + '</span><div>' + R(x, ctx) + '</div></li>').join('') + '</ol>';
  }

  /* ------------------------------------------------------------- question bank */
  function vBank(v, params) {
    const st = { s: params.get('s') || 'all', src: params.get('src') || 'all', l: params.get('l') || 'all', d: 'all', exam: params.get('exam') || 'all', page: 1, st: params.get('st') || 'all', y: 'all' };
    const examKeys = Object.keys(EXAMS).filter(k => st.s === 'all' ? (DATA.n.byExam || {})[k] : (DATA.n.paper || {})[k + '|' + st.s]);
    const years = [...new Set(Object.keys(EXAMS).filter(k => (DATA.n.byExam || {})[k]).map(k => String(EXAMS[k].date || '').slice(0, 4)).filter(Boolean))].sort().reverse();
    const kindOf = q => q.src && q.src.k !== 'trial' ? ((EXAMS[q.src.exam] || {}).kind || 'exam') : 'trial';
    const T3b = (a, e, z) => prefs.lang === 'ar' ? a : prefs.lang === 'zh' ? z : e;
    const E = window.MEEP_ENGINE, saved = E ? new Set(E.savedIds()) : new Set();
    function filtered() {
      return BANK.filter(q => (st.s === 'all' || q.s === st.s) && (st.l === 'all' || q.l === st.l) && (st.d === 'all' || String(q.d || 2) === st.d) &&
        (st.src === 'all' || (st.src === 'exam' ? q.src && q.src.k !== 'trial' : st.src === 'trial' ? !q.src || q.src.k === 'trial' : st.src === 'official' ? /^(official|mock)$/.test(kindOf(q)) : kindOf(q) === st.src)) &&
        (st.exam === 'all' || (q.src && q.src.exam === st.exam)) && (st.y === 'all' || (q.src && q.src.exam && String((EXAMS[q.src.exam] || {}).date || '').startsWith(st.y))) &&
        (st.st === 'all' || (st.st === 'new' ? !D.ans[q.id] : st.st === 'wrong' ? D.ans[q.id] && !D.ans[q.id][0] : st.st === 'right' ? D.ans[q.id] && D.ans[q.id][0] : saved.has(q.id))));
    }
    function draw() {
      const list = filtered(); const per = 25; const shown = list.slice(0, st.page * per);
      const lessons = st.s === 'all' ? [] : SUBJ[st.s].units.flatMap(u => u.lessons);
      v.innerHTML = `
        <div class="crumbs"><a href="#/home">${t('home')}</a> / ${t('bank')}</div>
        <h1>❖ ${t('bank')}</h1>
        <div class="filters">
          <div class="seg" id="fs">${['all', 'math', 'physics', 'chemistry', 'chinese'].map(k => '<button data-v="' + k + '" class="' + (st.s === k ? 'on' : '') + '">' + (k === 'all' ? t('filterAll') : t(k)) + '</button>').join('')}</div>
          <div class="seg" id="fst">${[['all', T3b('الكل', 'All', '全部')], ['new', T3b('لم أحلها', 'Unsolved', '未做')], ['wrong', T3b('أخطأت فيها', 'Wrong', '做错')], ['right', T3b('صحيحة', 'Correct', '做对')], ['saved', T3b('المحفوظة', 'Saved', '收藏')]].map(([k, l]) => '<button data-v="' + k + '" class="' + (st.st === k ? 'on' : '') + '">' + l + '</button>').join('')}</div>
          <select id="fsrc" aria-label="${T3b('المصدر', 'Source', '来源')}">${[['all', T3b('كل المصادر', 'All sources', '全部来源')], ['exam', T3b('كل أسئلة الاختبارات والكتب', 'All past exams and books', '全部真题与教材')], ['official', T3b('أوراق رسمية موثّقة', 'Verified official papers', '官方真题')], ['recalled', T3b('اختبارات سابقة (مسترجعة)', 'Past exams (recalled)', '回忆版真题')], ['book', T3b('كتب مقررة', 'Textbooks', '教材')], ['trial', T3b('تدريب من إعداد المنصة', 'Platform practice', '平台练习题')]].map(([k, l]) => '<option value="' + k + '"' + (st.src === k ? ' selected' : '') + '>' + l + '</option>').join('')}</select>
          <select id="fy" aria-label="${T3b('السنة', 'Year', '年份')}"><option value="all">${T3b('كل السنوات', 'All years', '全部年份')}</option>${years.map(y => '<option value="' + y + '"' + (st.y === y ? ' selected' : '') + '>' + N(y) + '</option>').join('')}</select>
          <select id="fexam"><option value="all">${t('session')}: ${t('filterAll')}</option>${examKeys.map(k => '<option value="' + k + '" ' + (st.exam === k ? 'selected' : '') + '>' + esc(L(EXAMS[k].name)) + '</option>').join('')}</select>
          ${lessons.length ? '<select id="fl"><option value="all">' + t('topic') + ': ' + t('filterAll') + '</option>' + lessons.map(l => '<option value="' + l.id + '" ' + (st.l === l.id ? 'selected' : '') + '>' + esc(L(l.title)) + '</option>').join('') + '</select>' : ''}
          <select id="fd"><option value="all">${t('difficulty')}: ${t('filterAll')}</option><option value="1" ${st.d === '1' ? 'selected' : ''}>${t('easy')}</option><option value="2" ${st.d === '2' ? 'selected' : ''}>${t('medium')}</option><option value="3" ${st.d === '3' ? 'selected' : ''}>${t('hard')}</option><option value="4" ${st.d === '4' ? 'selected' : ''}>${T3('تحدٍّ', 'Challenge', '挑战')}</option></select>
          <span class="muted" style="margin-inline-start:auto">${N(list.length)} ${t('results')}</span>
          <a class="btn sm" id="pr" href="#">${t('practiceThese')}</a>
        </div>
        <div class="qlist" id="ql">${shown.map((q, i) => qRow(q, i)).join('')}</div>
        ${shown.length < list.length ? '<div style="text-align:center;margin-top:16px"><button class="btn ghost" id="more">+ ' + N(Math.min(per, list.length - shown.length)) + '</button> <span class="muted">' + N(shown.length) + ' ' + t('of') + ' ' + N(list.length) + '</span></div>' : ''}`;
      $$('#fs button', v).forEach(b => b.onclick = () => { st.s = b.dataset.v; st.l = 'all'; st.page = 1; draw(); });
      $$('#fst button', v).forEach(b => b.onclick = () => { st.st = b.dataset.v; st.page = 1; draw(); });
      $('#fsrc', v).onchange = e => { st.src = e.target.value; st.page = 1; draw(); };
      $('#fy', v).onchange = e => { st.y = e.target.value; st.page = 1; draw(); };
      const fl = $('#fl', v); if (fl) fl.onchange = () => { st.l = fl.value; st.page = 1; draw(); };
      $('#fd', v).onchange = e => { st.d = e.target.value; st.page = 1; draw(); };
      $('#fexam', v).onchange = e => { st.exam = e.target.value; st.page = 1; draw(); };
      const mb = $('#more', v); if (mb) mb.onclick = () => { st.page++; draw(); };
      $('#pr', v).onclick = e => { e.preventDefault(); sessionIds = list.map(q => q.id); location.hash = '#/practice?ids=1&n=' + Math.min(20, list.length); };
      $$('.qrow', v).forEach(r => r.onclick = () => { location.hash = '#/q/' + r.dataset.id; });
    }
    draw();
  }
  let sessionIds = null;
  function qRow(q, i) {
    const r = D.ans[q.id];
    const stem = q.s === 'chinese' ? '<span class="zh">' + R(q.q.zh, 'none') + '</span>' : R(L(q.q), ctxOf(q));
    return `<div class="qrow" data-id="${q.id}"><span class="qnum" style="background:${SUBJ[q.s].color}">${ICO(SUBJ[q.s].ico)}</span>
      <div><div class="qt">${stem}</div><div class="tags">${srcPill(q)}${diffPill(q)}<span class="pill">${esc(L((CUR.lessonById[q.l] || {}).title))}</span></div></div>
      <span>${r ? (r[0] ? '<span class="pill ok">✓</span>' : '<span class="pill" style="color:var(--bad)">✗</span>') : ''}</span></div>`;
  }
  function vSingle(id, v) {
    v = v || $('#view');
    if (!QBY[id] && window.MEEP_STUDIO && MEEP_STUDIO.adopt) MEEP_STUDIO.adopt([id]);
    const q = QBY[id]; if (!q) return vBank(v, new URLSearchParams());
    v.innerHTML = '<div class="crumbs"><a href="#/home">' + t('home') + '</a> / <a href="#/bank?s=' + q.s + '">' + t('bank') + '</a> / ' + esc(q.id) + '</div>';
    v.appendChild(questionCard(q, { num: q.src && q.src.n ? q.src.n : '•' }));
    v.insertAdjacentHTML('beforeend', '<div class="qnav"><a class="btn ghost" href="#/bank?s=' + q.s + '">' + t('back') + '</a></div>');
  }

  function shuffle(a, seed) { const r = rng(seed || Date.now()); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  function vPractice(v, params) {
    const n = +params.get('n') || 10;
    let pool;
    if (params.get('ids') && sessionIds) pool = sessionIds.map(id => QBY[id]).filter(Boolean);
    else {
      pool = BANK.filter(q => (!params.get('s') || q.s === params.get('s')) && (!params.get('l') || q.l === params.get('l')) && (!params.get('k') || q.k === params.get('k')));
      if (params.get('wrong')) { const w = pool.filter(q => D.ans[q.id] && !D.ans[q.id][0]); if (w.length) pool = w; }
      // prefer unseen questions
      const unseen = pool.filter(q => !D.ans[q.id]);
      if (unseen.length >= n) pool = unseen;
    }
    let qs = shuffle(pool.slice()).slice(0, n);
    let i = 0, score = 0, answered = {};
    const saved = safeGet(rk('prac'));
    if (saved && saved.h === location.hash && Array.isArray(saved.ids)) {
      const rq = saved.ids.map(id => QBY[id]).filter(Boolean);
      if (rq.length) { qs = rq; i = Math.min(saved.i || 0, qs.length); score = saved.score || 0; answered = saved.answered || {}; }
    }
    function draw() {
      if (i < qs.length) rsSet(('prac'), { h: location.hash, ids: qs.map(q => q.id), i, score, answered }); else rmKey('prac');
      if (i >= qs.length) {
        v.innerHTML = `<div class="card" style="text-align:center;max-width:560px;margin:20px auto"><div class="score-big">${N(score)}/${N(qs.length)}</div><p class="muted">${t('accuracy')}: ${N(Math.round(score / Math.max(1, qs.length) * 100))}%</p>
          <div class="row" style="justify-content:center"><a class="btn" href="${location.hash.replace(/[?&]r=\d+/, '') + (location.hash.indexOf('?') < 0 ? '?' : '&') + 'r=' + Date.now()}">${t('tryAgain')}</a><a class="btn ghost" href="#/home">${t('home')}</a></div></div>`;
        return;
      }
      const q = qs[i];
      v.innerHTML = `<div class="crumbs"><a href="#/home">${t('home')}</a> / ${t('randomPractice')}</div>
        <div class="row" style="justify-content:space-between;margin-bottom:12px"><b>${N(i + 1)} ${t('of')} ${N(qs.length)}</b><div class="bar" style="flex:1;max-width:400px"><i style="width:${(i) / qs.length * 100}%"></i></div><span class="pill ok">✓ ${N(score)}</span></div>`;
      const c = questionCard(q, { num: i + 1, srs: params.get('srs') === '1', onAnswer: ok => { if (!answered[i]) { answered[i] = 1; if (ok) score++; rsSet(('prac'), { h: location.hash, ids: qs.map(q => q.id), i, score, answered }); } nb.disabled = false; } });
      v.appendChild(c);
      v.insertAdjacentHTML('beforeend', '<div class="qnav"><button class="btn ghost" id="pv" ' + (i === 0 ? 'disabled' : '') + '>' + t('prev') + '</button><button class="btn" id="nx">' + t('next') + '</button></div>');
      const nb = $('#nx', v);
      nb.onclick = () => { i++; draw(); window.scrollTo(0, 0); };
      $('#pv', v).onclick = () => { if (i > 0) { i--; draw(); } };
    }
    if (!qs.length) { v.innerHTML = '<p class="muted">' + t('noData') + '</p>'; return; }
    draw();
  }

  /* --------------------------------------------------------------- mock exams */
  const MOCK_FMT = { math: { n: 48, min: 60 }, physics: { n: 48, min: 60 }, chemistry: { n: 48, min: 60 }, chinese: { n: 80, min: 90 } };
  function vMocks(v) {
    const bySub = Object.assign({}, DATA.n.paper || {});
    v.innerHTML = `
      <div class="crumbs"><a href="#/home">${t('home')}</a> / ${t('mocks')}</div>
      <h1>⏱ ${t('mockTitle')}</h1><p class="muted">${t('mockDesc')}</p>
      ${(() => { const sv = safeGet(rk('mock')); if (!sv || !sv.sig) return ''; const [ss, ee] = sv.sig.split('|'); if (!SUBJ[ss]) return ''; const href = '#/mock/' + ss + (ee ? '?exam=' + ee : ''); const done = (sv.sel || []).filter(x => x != null).length; const ar = prefs.lang === 'ar', zh = prefs.lang === 'zh';
        return '<div class="card" style="border:2px solid var(--gold,#d97b1f);margin-bottom:16px"><h3>↩ ' + (ar ? 'لديك اختبار غير مكتمل' : zh ? '你有未完成的模考' : 'You have an unfinished exam') + '</h3><p class="muted">' + L(SUBJ[ss].name) + ' — ' + (ar ? 'أجبت ' : '') + N(done) + ' ' + t('of') + ' ' + N((sv.ids || []).length) + ' — ' + (ar ? 'بقي ' : '') + N(Math.ceil((sv.left || 0) / 60000)) + ' ' + t('minutes') + '</p><div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn" href="' + href + '">' + (ar ? 'أكمل من حيث توقفت' : zh ? '继续' : 'Continue') + '</a><a class="btn ghost" href="' + href + (ee ? '&' : '?') + 'new=1">' + (ar ? 'ابدأ اختباراً جديداً' : zh ? '重新开始' : 'Start a new one') + '</a></div></div>'; })()}
      <div class="grid g4">${CUR.subjects.map(s => `<div class="card subj-card"><span class="sym" style="background:${s.color}">${ICO(s.ico)}</span><h3>${L(s.name)}</h3>
        <div class="muted">${N(MOCK_FMT[s.id].n)} ${t('questions')} · ${N(MOCK_FMT[s.id].min)} ${t('minutes')}</div>
        <div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn" href="#/mock/${s.id}">${t('startMock')}</a><a class="btn ghost" href="#/mock/${s.id}?instant=1">${(prefs.lang === 'ar' ? '⚡ مع الحل الفوري' : prefs.lang === 'zh' ? '⚡ 即时解析' : '⚡ Instant solutions')}</a></div></div>`).join('')}</div>
      <div class="sec-h"><h2>★ ${prefs.lang === 'ar' ? 'محاكاة اختبارات حقيقية سابقة' : prefs.lang === 'zh' ? '历年真题模考' : 'Replay real past exams'}</h2></div>
      <div class="grid g3">${Object.keys(bySub).filter(k => bySub[k] >= 10).sort((x, y) => String((EXAMS[y.split('|')[0]] || {}).date || '').localeCompare(String((EXAMS[x.split('|')[0]] || {}).date || ''))).map(k => { const [ek, s] = k.split('|'); const ex = EXAMS[ek]; return `<div class="card"><div class="row" style="justify-content:space-between"><span class="pill ${ex.kind === 'recalled' ? 'exam' : 'off'}">★ ${esc(L(ex.name))}</span><span class="subj-dot" style="background:${SUBJ[s].color}"></span></div>
        <h3 style="margin-top:10px">${L(SUBJ[s].name)}</h3><div class="muted" style="font-size:14px">${N(bySub[k])} ${t('questions')} · ${esc(ex.date || '')}</div><p class="muted" style="font-size:13px">${esc(L(ex.note) || '')}</p>
        <div class="row" style="gap:8px;flex-wrap:wrap"><a class="btn ghost" href="#/mock/${s}?exam=${ek}">${t('startMock')}</a><a class="btn gold" href="#/mock/${s}?exam=${ek}&instant=1">${(prefs.lang === 'ar' ? '⚡ مع الحل الفوري' : prefs.lang === 'zh' ? '⚡ 即时解析' : '⚡ Instant solutions')}</a></div></div>`; }).join('')}</div>
      <div class="sec-h"><h2>${t('mockHistory')}</h2></div>
      <div class="card">${D.mocks.length ? '<table style="width:100%;border-collapse:collapse">' + D.mocks.slice().reverse().slice(0, 20).map(m => '<tr style="border-bottom:1px solid var(--line)"><td style="padding:8px">' + L(SUBJ[m.s].name) + (m.exam ? ' · ' + esc(L((EXAMS[m.exam] || {}).name)) : '') + '</td><td>' + esc(new Date(m.date).toLocaleString(prefs.lang === 'zh' ? 'zh-CN' : prefs.lang)) + '</td><td><b>' + N(m.score) + '/' + N(m.total) + '</b></td><td>' + N(Math.round(m.score / m.total * 100)) + '%</td></tr>').join('') + '</table>' : '<p class="muted">' + t('noData') + '</p>'}</div>`;
  }
  function vMockRun(sid, params) {
    const v = $('#view');
    const s = SUBJ[sid]; if (!s) return vMocks(v);
    const fmt = MOCK_FMT[sid]; const exam = params.get('exam');
    let qs;
    if (exam) qs = BANK.filter(q => q.s === sid && q.src && q.src.exam === exam).sort((a, b) => (a.src.n || 0) - (b.src.n || 0));
    else {
      // balanced across lessons, mix exam + trial
      const pool = shuffle(BANK.filter(q => q.s === sid));
      const byL = {}; pool.forEach(q => (byL[q.l] = byL[q.l] || []).push(q));
      const ls = Object.keys(byL); qs = []; let k = 0;
      while (qs.length < fmt.n && ls.some(l => byL[l].length)) { const l = ls[k++ % ls.length]; if (byL[l].length) qs.push(byL[l].pop()); }
    }
    const sig = sid + '|' + (exam || '');
    if (params.get('new')) { try { history.replaceState(null, '', location.pathname + location.search + location.hash.replace(/[?&]new=1/, '')); } catch (e) { } }
    const sv = safeGet(rk('mock'));
    let resumed = false;
    if (sv && sv.sig === sig && !params.get('new') && Array.isArray(sv.ids)) { const rq = sv.ids.map(id => QBY[id]).filter(Boolean); if (rq.length === sv.ids.length) { qs = rq; resumed = true; } }
    const total = qs.length; const minutes = exam ? Math.round(fmt.min * total / fmt.n) || fmt.min : fmt.min;
    const sel = resumed ? sv.sel : new Array(total).fill(null), flags = resumed ? sv.flags : new Array(total).fill(false);
    let cur = resumed ? sv.cur || 0 : 0, end = Date.now() + (resumed ? sv.left : minutes * 60000), finished = false, instant = resumed ? !!sv.instant : params.get('instant') === '1';
    // الوقت يتجمّد عند الخروج ويكمل من نفس النقطة عند العودة
    function persist() { if (!finished) rsSet(('mock'), { sig, ids: qs.map(q => q.id), sel, flags, cur, instant, left: Math.max(0, end - Date.now()) }); }
    if (resumed) setTimeout(() => toast(prefs.lang === 'ar' ? '↩ أكملت اختبارك من حيث توقفت' : prefs.lang === 'zh' ? '↩ 继续上次的模考' : '↩ Continuing your unfinished exam'), 300);
    function pal(review) {
      return '<div class="palette">' + qs.map((q, i) => '<button data-i="' + i + '" class="' + (review ? (sel[i] === q.a ? 'r-ok' : 'r-no') : (sel[i] != null ? (instant ? (sel[i] === q.a ? 'r-ok ' : 'r-no ') : 'ans ') : '') + (flags[i] ? 'flag ' : '')) + (i === cur ? ' cur' : '') + '">' + (i + 1) + '</button>').join('') + '</div>';
    }
    function draw() {
      v.innerHTML = `<div class="crumbs"><a href="#/mocks">${t('mocks')}</a> / ${L(s.name)}${exam ? ' · ' + esc(L(EXAMS[exam].name)) : ''}</div>
        <div class="mock-grid"><div id="mq"></div>
        <aside class="mock-side card"><div class="muted" style="text-align:center">${t('timeLeft')}</div><div class="timer" id="tm"></div>
        <div class="muted" style="text-align:center;font-size:13px;margin:6px 0 12px">${N(sel.filter(x => x != null).length)}/${N(total)}${instant ? ' · ✓ ' + N(sel.filter((x, i) => x === qs[i].a).length) : ''}</div>
        <label class="instant-tg"><input type="checkbox" id="inst" ${instant ? 'checked' : ''}> ${(prefs.lang === 'ar' ? '⚡ مع الحل الفوري' : prefs.lang === 'zh' ? '⚡ 即时解析' : '⚡ Instant solutions')}</label>${pal(false)}
        <div class="row" style="margin-top:14px;justify-content:space-between"><button class="btn ghost sm" id="fl">⚑ ${t('flag')}</button><button class="btn sm" id="sb">${t('submit')}</button></div></aside></div>`;
      const c = instant && sel[cur] != null ? questionCard(qs[cur], { num: cur + 1, review: { sel: sel[cur] } }) : questionCard(qs[cur], { num: cur + 1, mock: { sel: sel[cur], onSelect: i => { sel[cur] = i; draw(); } } });
      $('#mq').appendChild(c);
      $('#mq').insertAdjacentHTML('beforeend', '<div class="qnav"><button class="btn ghost" id="pv" ' + (cur ? '' : 'disabled') + '>' + t('prev') + '</button><button class="btn" id="nx" ' + (cur < total - 1 ? '' : 'disabled') + '>' + t('next') + '</button></div>');
      $('#pv').onclick = () => { cur--; draw(); }; $('#nx').onclick = () => { cur++; draw(); };
      $$('.palette button', v).forEach(b => b.onclick = () => { cur = +b.dataset.i; draw(); });
      { const pc = $('.palette .cur', v), pp = pc && pc.parentNode; if (pp && pp.scrollWidth > pp.clientWidth) pp.scrollLeft = pc.offsetLeft - pp.clientWidth / 2 + pc.offsetWidth / 2; }
      $('#fl').onclick = () => { flags[cur] = !flags[cur]; draw(); };
      $('#inst').onchange = e => { instant = e.target.checked; draw(); };
      persist();
      $('#sb').onclick = () => { if (confirm(t('confirmSubmit') + (sel.includes(null) ? '\n' + t('unanswered') + ': ' + sel.filter(x => x == null).length : ''))) finish(); };
      tick();
    }
    function tick() {
      const el = $('#tm'); if (!el) return;
      const left = Math.max(0, end - Date.now()); const m = Math.floor(left / 60000), sec = Math.floor(left % 60000 / 1000);
      el.textContent = String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0'); el.classList.toggle('low', left < 5 * 60000);
      if (sec % 5 === 0) persist();
      if (left <= 0 && !finished) finish();
    }
    const iv = setInterval(tick, 1000);
    const onHide = () => persist();
    window.addEventListener('pagehide', onHide); document.addEventListener('visibilitychange', onHide);
    cleanup = () => { persist(); clearInterval(iv); window.removeEventListener('pagehide', onHide); document.removeEventListener('visibilitychange', onHide); };
    function finish() {
      if (finished) return; finished = true; clearInterval(iv); rmKey('mock');
      let score = 0; qs.forEach((q, i) => { if (sel[i] != null) { const ok = sel[i] === q.a; if (ok) score++; recordAnswer(q, ok, { sel: sel[i], mock: true }); } });
      D.mocks.push({ s: sid, exam, score, total, date: Date.now(), dur: minutes * 60000 - Math.max(0, end - Date.now()) }); D.xp += 50; saveData();
      // per-lesson breakdown
      const by = {}; qs.forEach((q, i) => { by[q.l] = by[q.l] || [0, 0]; by[q.l][1]++; if (sel[i] === q.a) by[q.l][0]++; });
      cur = 0;
      function rdraw() {
        v.innerHTML = `<div class="crumbs"><a href="#/mocks">${t('mocks')}</a> / ${L(s.name)}</div>
        <div class="grid g2"><div class="card" style="text-align:center"><div class="muted">${t('score')}</div><div class="score-big">${N(score)}<span style="font-size:24px;color:var(--muted)">/${N(total)}</span></div><p>${t('accuracy')}: <b>${N(Math.round(score / total * 100))}%</b> · ${t('unanswered')}: ${N(sel.filter(x => x == null).length)}</p>
          <div class="row" style="justify-content:center"><a class="btn" href="#/mocks">${t('mocks')}</a><a class="btn ghost" href="#/progress">${t('progress')}</a></div></div>
        <div class="card"><h3>${t('topic')}</h3>${Object.keys(by).map(l => '<div style="margin-bottom:8px"><div class="row" style="justify-content:space-between;font-size:14px"><span>' + esc(L((CUR.lessonById[l] || {}).title)) + '</span><b>' + N(by[l][0]) + '/' + N(by[l][1]) + '</b></div><div class="bar"><i style="width:' + (by[l][0] / by[l][1] * 100) + '%"></i></div></div>').join('')}</div></div>
        <div class="sec-h"><h2>${t('review')}</h2></div>
        <div class="mock-grid"><div id="rq"></div><aside class="mock-side card">${pal(true)}</aside></div>`;
        $('#rq').appendChild(questionCard(qs[cur], { num: cur + 1, review: { sel: sel[cur] } }));
        $$('.palette button', v).forEach(b => b.onclick = () => { cur = +b.dataset.i; rdraw(); $('#rq').scrollIntoView({ behavior: 'smooth' }); });
      }
      rdraw();
    }
    if (!total) { v.innerHTML = '<p>' + t('noData') + '</p>'; return; }
    draw();
  }

  /* ------------------------------------------------------------------ study plan */
  function planDayIndex() { if (!D.plan) return -1; const s = new Date(D.plan.start + 'T00:00:00'); const n = new Date(today() + 'T00:00:00'); return Math.round((n - s) / 86400000); }
  function buildPlan(days, track, hours, examDate) {
    const subs = track === 'hum' ? ['math', 'chinese'] : track === 'sci-p' ? ['math', 'physics', 'chinese'] : track === 'sci-c' ? ['math', 'chemistry', 'chinese'] : ['math', 'physics', 'chemistry', 'chinese'];
    const lessonsBy = {}; subs.forEach(s => lessonsBy[s] = SUBJ[s].units.filter(u => !u.track || (track === 'hum' ? u.track === 'h' : u.track === 's')).flatMap(u => u.lessons).filter(l => !D.les[l.id]).map(l => l.id));
    const learnDays = Math.max(1, Math.round(days * (days <= 14 ? 0.6 : 0.7)));
    const totalL = subs.reduce((a, s) => a + lessonsBy[s].length, 0);
    const perDay = Math.max(1, Math.ceil(totalL / learnDays));
    const qPer = Math.max(8, Math.round(hours * 10));
    const out = []; let si = 0;
    for (let d = 0; d < days; d++) {
      const tasks = [];
      if (d < learnDays) {
        let added = 0, guard = 0;
        while (added < perDay && guard++ < 20) { const s = subs[si++ % subs.length]; if (lessonsBy[s].length) { const id = lessonsBy[s].shift(); tasks.push({ type: 'lesson', id }); tasks.push({ type: 'practice', s, l: id, n: Math.max(5, Math.round(qPer / perDay)) }); added++; } if (subs.every(x => !lessonsBy[x].length)) break; }
        if (d % 7 === 6) tasks.push({ type: 'review', s: subs[d % subs.length] });
        if (!tasks.length) tasks.push({ type: 'practice', s: subs[d % subs.length], n: qPer });
      } else {
        const s = subs[(d - learnDays) % subs.length];
        const left = days - d;
        if (left <= 3 || (d - learnDays) % 2 === 0) tasks.push({ type: 'mock', s });
        tasks.push({ type: 'review', s });
        tasks.push({ type: 'practice', s: subs[(d + 1) % subs.length], n: qPer });
      }
      out.push({ tasks });
    }
    return { start: today(), days: out, n: days, track, hours, examDate, done: {} };
  }
  function vPlan(v, params) {
    if (D.plan) return drawPlan(v);
    const def = new Date(); def.setDate(def.getDate() + 30);
    v.innerHTML = `<div class="crumbs"><a href="#/home">${t('home')}</a> / ${t('plan')}</div>
      <h1>🗓 ${t('planTitle')}</h1><p class="muted">${t('planDesc')}</p>
      <div class="card"><div class="choice" id="dur">
        <label><input type="radio" name="d" value="14"><b>⚡ ${t('plan2w')}</b><span class="muted">14 ${t('day') === 'اليوم' ? 'يومًا' : 'days'}</span></label>
        <label><input type="radio" name="d" value="30" checked><b>📘 ${t('plan1m')}</b><span class="muted">30</span></label>
        <label><input type="radio" name="d" value="60"><b>🏛 ${t('plan2m')}</b><span class="muted">60</span></label></div>
        <div class="grid g3" style="margin-top:16px">
          <label>${t('track')}<br><select id="tr" style="width:100%"><option value="sci">${t('trackSci')}</option><option value="sci-p">${t('physics')} + ${t('math')} + ${t('chinese')}</option><option value="sci-c">${t('chemistry')} + ${t('math')} + ${t('chinese')}</option><option value="hum">${t('trackHum')}</option></select></label>
          <label>${t('examDate')}<br><input type="date" id="ed" style="width:100%" value="${def.toISOString().slice(0, 10)}"></label>
          <label>${t('hoursPerDay')}<br><input type="number" id="hp" min="1" max="12" value="3" style="width:100%"></label>
        </div>
        <button class="btn gold" id="bp" style="margin-top:18px">✦ ${t('buildPlan')}</button></div>`;
    const pd = params && params.get && params.get('d'); if (pd) { const r = $('#dur input[value="' + pd + '"]', v); if (r) r.checked = true; }
    $('#ed', v).onchange = () => { const d = Math.round((new Date($('#ed').value) - new Date(today())) / 86400000); const r = d <= 20 ? '14' : d <= 45 ? '30' : '60'; $$('#dur input').forEach(i => i.checked = i.value === r); };
    $('#bp', v).onclick = () => { const days = +$('#dur input:checked').value; D.plan = buildPlan(days, $('#tr').value, +$('#hp').value || 3, $('#ed').value); saveData(); toast('✓ ' + t('planReady')); drawPlan(v); };
  }
  function drawPlan(v) {
    const p = D.plan, di = planDayIndex();
    const left = p.examDate ? Math.round((new Date(p.examDate) - new Date(today())) / 86400000) : null;
    let doneC = 0, totC = 0; p.days.forEach((d, i) => d.tasks.forEach((x, j) => { totC++; if (taskDone(Object.assign({ key: i + ':' + j }, x))) doneC++; }));
    v.innerHTML = `<div class="crumbs"><a href="#/home">${t('home')}</a> / ${t('plan')}</div>
      <div class="row" style="justify-content:space-between"><h1>🗓 ${t('planReady')}</h1><div class="row no-print"><button class="btn ghost sm" onclick="window.print()">🖨 ${t('exportPlan')}</button><button class="btn ghost sm" id="rp">↺ ${t('resetPlan')}</button></div></div>
      <div class="grid g3" style="margin-bottom:18px"><div class="card kpi"><span class="l">${t('track')}</span><span class="v" style="font-size:18px">${p.track === 'hum' ? t('trackHum') : t('trackSci')}</span></div>
      <div class="card kpi"><span class="l">${t('examDate')}</span><span class="v">${left != null ? N(Math.max(0, left)) + ' ' + t('daysLeft') : '—'}</span></div>
      <div class="card kpi"><span class="l">${t('done')}</span><span class="v">${N(doneC)}/${N(totC)}</span><div class="bar"><i style="width:${doneC / Math.max(1, totC) * 100}%"></i></div></div></div>
      <div class="plan-days">${p.days.map((d, i) => { const dt = new Date(p.start + 'T00:00:00'); dt.setDate(dt.getDate() + i);
        return `<div class="pday ${i === di ? 'today' : ''}"><h4><span>${prefs.lang === 'zh' ? t('day') + N(i + 1) + '天' : t('day') + ' ' + N(i + 1)}</span><span class="muted">${dt.toLocaleDateString(prefs.lang === 'zh' ? 'zh-CN' : prefs.lang, { month: 'short', day: 'numeric' })}</span></h4>
        <div>${d.tasks.map((x, j) => taskRow(Object.assign({ key: i + ':' + j }, x))).join('')}</div></div>`; }).join('')}</div>`;
    $$('.pday .task', v).forEach(el => { el.style.padding = '6px 0'; el.style.fontSize = '13.5px'; const g = $('.btn', el); if (g) g.remove(); });
    bindTasks(v);
    $('#rp', v).onclick = () => { if (confirm(t('resetPlan') + '?')) { D.plan = null; saveData(); vPlan(v); } };
    const td = $('.pday.today', v); if (td) setTimeout(() => td.scrollIntoView({ block: 'center' }), 50);
  }

  /* -------------------------------------------------------------- progress view */
  function vProgress(v) {
    const lv = levelInfo();
    const rows = CUR.subjects.map(s => ({ s, st: subjectStats(s.id) }));
    const lessonAcc = Object.values(CUR.lessonById).map(l => ({ l, st: lessonStats(l.id) })).filter(x => x.st.attempted >= 3);
    const weak = lessonAcc.slice().sort((a, b) => a.st.acc - b.st.acc).slice(0, 6);
    const strong = lessonAcc.slice().sort((a, b) => b.st.acc - a.st.acc).slice(0, 6);
    const days = []; const d = new Date(); for (let i = 13; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); const k = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); days.push({ k, a: D.act[k] || {} }); }
    const maxQ = Math.max(5, ...days.map(x => x.a.q || 0));
    v.innerHTML = `<div class="crumbs"><a href="#/home">${t('home')}</a> / ${t('progress')}</div>
      <h1>▥ ${t('progress')}</h1>
      <div class="grid g3"><div class="card kpi" style="align-items:center;text-align:center"><span class="l">${t('level')}</span>${ring(lv.pct)}<span class="v">${N(lv.lv)} · ${lv.name}</span><span class="l">${N(lv.xp)} ${t('xp')}</span></div>
      <div class="card" style="grid-column:span 2"><h3>${t('dailyActivity')} (14)</h3>
        <svg viewBox="0 0 560 170" style="width:100%;height:auto" direction="ltr">${days.map((x, i) => { const h = (x.a.q || 0) / maxQ * 120, hc = (x.a.c || 0) / maxQ * 120; return `<rect x="${i * 40 + 8}" y="${140 - h}" width="24" height="${h}" rx="5" fill="var(--gold-soft)" stroke="var(--gold)"/><rect x="${i * 40 + 8}" y="${140 - hc}" width="24" height="${hc}" rx="5" fill="var(--crimson)"/><text x="${i * 40 + 20}" y="160" font-size="10" text-anchor="middle" fill="var(--muted)">${x.k.slice(8)}</text>`; }).join('')}</svg>
        <div class="muted" style="font-size:13px"><span class="subj-dot" style="background:var(--crimson)"></span> ${t('correct')} <span class="subj-dot" style="background:var(--gold)"></span> ${t('solved')}</div></div></div>
      <div class="sec-h"><h2>${t('subjects')}</h2></div>
      <div class="grid g4">${rows.map(({ s, st }) => `<div class="card"><div class="row"><span class="subj-dot" style="background:${s.color}"></span><b>${L(s.name)}</b></div>${ring(st.acc, s.color)}<div class="muted" style="font-size:13.5px">${t('solved')}: ${N(st.attempted)}/${N(st.total)}<br>${t('lessonsDone')}: ${N(st.lessonsDone)}/${N(st.lessons)}</div></div>`).join('')}</div>
      <div class="grid g2" style="margin-top:18px"><div class="card"><h3>⚠️ ${t('weakTopics')}</h3>${weak.length ? weak.map(topicBar).join('') : '<p class="muted">' + t('noData') + '</p>'}</div>
      <div class="card"><h3>🏆 ${t('strongTopics')}</h3>${strong.length ? strong.map(topicBar).join('') : '<p class="muted">' + t('noData') + '</p>'}</div></div>`;
  }
  function topicBar(x) {
    return '<div style="margin-bottom:10px"><div class="row" style="justify-content:space-between;font-size:14px"><a href="#/lesson/' + x.l.id + '">' + esc(L(x.l.title)) + '</a><b>' + N(Math.round(x.st.acc * 100)) + '%</b></div><div class="bar"><i style="width:' + x.st.acc * 100 + '%;background:' + SUBJ[x.l.s].color + '"></i></div><a class="muted" style="font-size:12.5px" href="#/practice?s=' + x.l.s + '&l=' + x.l.id + '&n=10">' + t('practiceThese') + ' →</a></div>';
  }

  /* --------------------------------------------------------------- settings/about */
  function vSettings(v) {
    v.innerHTML = `<div class="crumbs"><a href="#/home">${t('home')}</a> / ${t('settings')}</div><h1>⚙ ${t('settings')}</h1>
      <div class="card" style="max-width:640px;display:grid;gap:18px">
        <div class="row" style="justify-content:space-between"><b>${t('language')}</b>${langPills()}</div>
        <div class="row" style="justify-content:space-between"><b>${t('digits')}</b><div class="seg" id="dg"><button data-v="ea" class="${prefs.digits === 'ea' ? 'on' : ''}">${t('digitsEA')}</button><button data-v="w" class="${prefs.digits === 'w' ? 'on' : ''}">${t('digitsW')}</button></div></div>
        ${prefs.lang === 'ar' ? '<div class="row" style="justify-content:space-between"><b>كتابة المعادلات</b><div class="seg" id="eqd"><button data-v="intl" class="' + (prefs.eq !== 'ar' ? 'on' : '') + '">كما في الاختبار (x = 2)</button><button data-v="ar" class="' + (prefs.eq === 'ar' ? 'on' : '') + '">بالرموز العربية (س = ٢)</button></div></div>' : ''}
        <div class="row" style="justify-content:space-between"><b>${T3('حجم الخط', 'Text size', '字号')}</b><div class="seg" id="fsz">${SIZES.map(k => '<button data-v="' + k + '" class="' + ((prefs.fs || 1) === k ? 'on' : '') + '">' + N(Math.round(k * 100)) + '%</button>').join('')}</div></div>
        <div class="row" style="justify-content:space-between"><b>${t('theme')}</b><div class="seg" id="th">${['auto', 'light', 'dark'].map(k => '<button data-v="' + k + '" class="' + (prefs.theme === k ? 'on' : '') + '">' + t(k) + '</button>').join('')}</div></div>
        <div class="card" style="background:var(--card-2);box-shadow:none">${MathR.renderMath('f(x)=\\frac{2x^2-3}{\\sqrt{x+1}}, \\ \\sin^2 \\theta+\\cos^2 \\theta=1', { lang: prefs.lang, digits: prefs.digits, ctx: 'math' })}<br>${MathR.renderMath('v=v_0+at, \\ F=ma=60\\u{N}', { lang: prefs.lang, digits: prefs.digits, ctx: 'phys' })}</div>
        <div><label class="row" style="gap:10px;align-items:flex-start;cursor:pointer"><input type="checkbox" id="shr" ${prefs.share === false ? '' : 'checked'} style="width:auto;margin-top:4px"><span><b>${T3('شارك إحصاءات مجهولة الهوية', 'Share anonymous statistics', '分享匿名统计')}</b><br><small class="muted">${T3('نرسل إلى الأكاديمية رقم السؤال، وهل كانت الإجابة صحيحة، والوقت بالثواني، ورقم الدرس الذي فتحته؛ دون اسمك أو حسابك أو جهازك. نستعملها لمعرفة الأسئلة الأصعب وتحسين الشروح.', 'We send the question id, whether the answer was right, the seconds spent and the lesson you opened — never your name, account or device. It shows the academy which questions are hardest so the explanations can improve.', '只发送题号、对错、用时和打开的课程编号，不含姓名、账号或设备信息，用于找出最难的题并改进讲解。')}</small></span></label></div>
        <div id="offCard"></div>
        ${MEEP_UI.tgCard()}
        <div><button class="btn ghost" id="rs" style="color:var(--bad)">${t('resetProgress')}</button></div>
      </div>`;
    if (window.MEEP_OFFLINE) MEEP_OFFLINE.card($('#offCard', v));
    bindLang(v);
    $$('#eqd button', v).forEach(b => b.onclick = () => { prefs.eq = b.dataset.v; MathR.sym = prefs.eq; savePrefs(); vSettings(v); });
    $$('#dg button', v).forEach(b => b.onclick = () => { prefs.digits = b.dataset.v; savePrefs(); vSettings(v); });
    $$('#th button', v).forEach(b => b.onclick = () => { prefs.theme = b.dataset.v; savePrefs(); applyPrefs(); vSettings(v); });
    $$('#fsz button', v).forEach(b => b.onclick = () => { prefs.fs = +b.dataset.v; savePrefs(); applyPrefs(); vSettings(v); });
    $('#shr', v).onchange = e => { prefs.share = e.target.checked; savePrefs(); if (!prefs.share) safeSet('meep:tally', { q: [], l: [] }); toast('✓'); };
    $('#rs', v).onclick = () => { if (confirm(t('resetConfirm'))) { try { localStorage.removeItem(dataKey()); } catch (e) { } loadData(); saveData(); if (window.MEPAccount && user && user.cloud) MEPAccount.pushNow('csca'); toast('✓'); } };
  }
  function vAbout(v) {
    const c = bankCounts();
    const ex = Object.keys(EXAMS).map(k => ({ k, e: EXAMS[k], n: (DATA.n.byExam || {})[k] || 0 })).filter(x => x.n);
    v.innerHTML = `<div class="crumbs"><a href="#/home">${t('home')}</a> / ${t('about')}</div>
      <div class="hero"><div class="row" style="gap:18px"><img src="../assets/brand/meep-mark.webp" alt="MEEP" style="width:86px;height:86px;object-fit:contain;position:relative"><div><h1 style="margin:0">${t('brand')}</h1><div style="color:var(--gold-2);font-weight:800">${t('brandSub')}</div><p style="margin:6px 0 0">${t('tagline')}</p></div></div></div>
      <div class="grid g2" style="margin-top:18px">
        <div class="card"><h3>${t('designerRole')}</h3><a class="fd-card" href="..${MEEP_FOUNDER.page[prefs.lang]}">${MEEP_FOUNDER.svg(64)}<span><b>${MEEP_FOUNDER.name(prefs.lang)}</b><small>${prefs.lang === 'en' ? MEEP_FOUNDER.ar : MEEP_FOUNDER.en}</small><i>${L(MEEP_FOUNDER.title)}</i></span></a>
          <p class="muted" style="margin-top:12px">${t('founder')} · ${t('contact')}: <a href="tel:${CFG.founderPhone.replace(/\s/g, '')}" dir="ltr">${CFG.founderPhone}</a> · <a href="${CFG.founderWhatsApp}" target="_blank" rel="noopener">WhatsApp ↗</a></p>
</div>
        <div class="card"><h3>❖ ${t('bank')}</h3><p><b>${N(c.total)}</b> ${t('totalQ')} — <b>${N(c.exam)}</b> ${t('examSourced')} · <b>${N(c.trial)}</b> ${t('trialMade')}</p>
          <ul style="padding-inline-start:18px">${ex.map(x => '<li>' + esc(L(x.e.name)) + ' — ' + N(x.n) + ' ' + t('questions') + (x.e.note ? '<br><small class="muted">' + esc(L(x.e.note)) + '</small>' : '') + '</li>').join('')}</ul>
          <p class="muted" style="font-size:13px">${t('trialNote')}</p></div>
      </div>
      <div class="card" style="margin-top:18px"><p>${t('syllabusNote')}</p><p class="muted">${t('disclaimer')} <a href="${CFG.officialSite}" target="_blank" rel="noopener">${t('officialSite')} ↗</a></p></div>`;
  }

  /* ----------------------------------------------------------------------- boot */
  function boot() {
    applyPrefs();
    if (window.Assistant) Assistant.unmount();
    if (!user) { document.documentElement.classList.remove('has-ses'); if (!(window.MEEP_UI && MEEP_UI.landing())) renderGate(); return; }
    document.documentElement.classList.add('has-ses');
    loadData();
    if (window.MEEP_CLOUD && !boot.cloud) { boot.cloud = 1; MEEP_CLOUD.start(); }
    renderShell();
    let restoreY = 0;
    if (!resumedOnce) {
      resumedOnce = true;
      const last = safeGet(rk('last'));
      const atStart = !INITIAL_HASH || INITIAL_HASH === '#' || INITIAL_HASH === '#/' || INITIAL_HASH === '#/home';
      if (atStart && last && last.h && !/^#\/?(home)?$/.test(last.h)) {
        try { history.replaceState(null, '', location.pathname + location.search + last.h); } catch (e) { }
        restoreY = last.y || 0;
        setTimeout(() => toast(prefs.lang === 'ar' ? '↩ تابعت من حيث توقفت' : prefs.lang === 'zh' ? '↩ 已回到上次学习的位置' : '↩ Resumed where you left off'), 300);
      }
    }
    route();
    if (restoreY) { const y = restoreY; [60, 400, 1200].forEach(ms => setTimeout(() => { if (window.scrollY < y - 40) window.scrollTo(0, y); }, ms)); rsSet(('last'), { h: location.hash, y }); }
    if (window.Assistant) Assistant.mount();
  }
  window.addEventListener('hashchange', route);
  const weak = () => Object.values(CUR.lessonById).map(l => ({ l, st: lessonStats(l.id) })).filter(x => x.st.attempted >= 2).map(x => ({ l: x.l, acc: x.st.acc })).filter(x => x.acc < 0.7).sort((a, b) => a.acc - b.acc);
  window.MEEP = { BANK, QBY, CUR, R, L, t, N, questionCard, weak, SUBJ, LESSONS: LESSON_CONTENT, prefs: () => prefs, data: () => D, save: saveData, record: recordAnswer, user: () => user,
    DATA, EXAMS, MOCK_FMT, esc, $, $$, T3, ring, srcPill, diffPill, topicPill, qStem, solHTML, optText, ctxOf, lessonStats, subjectStats, streak, levelInfo, contItems, contHtml, act, today, shuffle, rng,
    rk, rsSet, rmKey, safeGet, safeSet, toast, route, signIn: u => signIn(u), signOut: () => signOut(), loadIndex, idx: () => IDX, subjOfId, heatmap, langPills, bindLang, lessonNum, renderTodayTasks, taskRow, taskHref, taskLabel, taskDone, bindTasks,
    weekCount, planDayIndex, buildPlan, savePrefs, applyPrefs, setCleanup: f => { cleanup = f; }, noteBox, reportBox, exSteps, Rtag, setSession: ids => { sessionIds = ids; }, boot: () => boot(), lessonContent: () => LESSON_CONTENT };
  window.MEEP_BOOT = boot;
})();
