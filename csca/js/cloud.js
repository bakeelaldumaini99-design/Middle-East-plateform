/* CSCA Academic Academy — the few things students share with the academy's server (Supabase), over plain fetch:
   - question reports (csca_report)
   - anonymous counts: which questions are answered and missed, which lessons are opened (csca_tally_add).
     Only the question or lesson id, right or wrong, and the seconds spent; no account, device or name.
     A student can turn this off in Settings.
   - what the admins publish: extra questions, exams and announcements (cached on the device).
   Every call is optional: offline, blocked or unconfigured, the academy works the same without it. */
(function () {
  'use strict';
  const CFG = window.MEEP_CONFIG || {};
  const BASE = (CFG.supabaseUrl || '').replace(/\/$/, ''), KEY = CFG.supabaseAnonKey || '';
  const on = !!(BASE && KEY);
  const M = () => window.MEEP;
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const lg = () => (M() && M().prefs().lang) || 'ar';
  const T = (a, e, z) => lg() === 'ar' ? a : lg() === 'zh' ? z : e;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const L = o => !o ? '' : typeof o === 'string' ? o : o[lg()] || o.en || o.ar || o.zh || '';

  /* Until supabase_csca_admin.sql has been run the tables do not exist and every call answers 404. One call finds out,
     the rest wait for it, and after a 404 the app asks again only an hour later; what is queued stays on the device. */
  const WAIT = 'meep:cloudWait', OK = 'meep:cloudOk';
  const paused = () => Date.now() - (+get(WAIT) || 0) < 3600000;
  let known = !!get(OK), gate = Promise.resolve();
  function rest(path, opt) {
    if (!on) return Promise.reject(new Error('not configured'));
    if (paused()) return Promise.reject(new Error('paused'));
    if (known) return send(path, opt);
    const p = gate.then(() => { if (paused()) throw new Error('paused'); return send(path, opt); });
    gate = p.then(() => { }, () => { });
    return p;
  }
  function send(path, opt) {
    opt = opt || {};
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const tm = ctl ? setTimeout(() => ctl.abort(), opt.timeout || 8000) : 0;
    return fetch(BASE + '/rest/v1/' + path, {
      method: opt.method || 'GET', keepalive: !!opt.keepalive, signal: ctl ? ctl.signal : undefined,
      headers: Object.assign({ apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, opt.headers || {}),
      body: opt.body ? JSON.stringify(opt.body) : undefined
    }).then(r => {
      clearTimeout(tm);
      if (r.status === 404 && !opt.soft) { known = false; put(OK, 0); put(WAIT, Date.now()); }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      if (!known) { known = true; put(OK, 1); }
      if (r.status === 204) return null;
      // a body cut short (page leaving, connection dropped) is a failure for a read, never an empty answer
      return (opt.method || 'GET') === 'GET' ? r.json() : r.json().catch(() => null);
    });
  }

  /* ---------- question reports ---------- */
  /* the server's counts accept letters, digits and hyphens; ids of built questions also hold one dot */
  const qid = { enc: s => String(s).replace(/\./g, '--'), dec: s => String(s).replace(/--/g, '.') };
  const REASONS = { answer: 'answer', text: 'text', solution: 'solution', other: 'other' };
  const report = rec => rest('rpc/csca_report', { method: 'POST', body: { p_qid: qid.enc(rec.id), p_reason: REASONS[rec.kind] || 'other', p_note: rec.text || null, p_lang: rec.lang || null } });
  function flushReports() {
    const pend = get('meep:reports') || []; if (!pend.length || !on) return;
    const rec = pend[0];
    report(rec).then(() => { const p2 = (get('meep:reports') || []).filter(x => !(x.id === rec.id && x.ts === rec.ts)); put('meep:reports', p2); if (p2.length) setTimeout(flushReports, 400); }, () => { });
  }

  /* ---------- anonymous counts ---------- */
  const TK = 'meep:tally';
  const sharing = () => { const p = M() && M().prefs(); return !p || p.share !== false; };
  let timer = 0;
  function queue() { return get(TK) || { q: [], l: [] }; }
  function add(kind, item) {
    if (!on || !sharing()) return;
    const t = queue(); t[kind].push(item);
    t.q = t.q.slice(-300); t.l = t.l.slice(-80); put(TK, t);
    if (t.q.length >= 25) flush(); else { clearTimeout(timer); timer = setTimeout(flush, 120000); }
  }
  let busy = false;
  function flush(keepalive) {
    if (!on || busy) return;
    const t = queue(); if (!t.q.length && !t.l.length) return;
    if (!sharing()) { put(TK, { q: [], l: [] }); return; }
    const q = t.q.slice(0, 100), l = t.l.slice(0, 40);
    busy = true;
    rest('rpc/csca_tally_add', { method: 'POST', body: { p: { q, l } }, keepalive }).then(() => {
      const now = queue(); now.q = now.q.slice(q.length); now.l = now.l.slice(l.length); put(TK, now);
    }, () => { }).then(() => { busy = false; });
  }
  const answer = (q, ok, info) => { if (q && q.id && !(info && info.review)) add('q', [qid.enc(q.id), ok ? 1 : 0, Math.round(Math.min(1800000, (info && info.ms) || 0) / 1000)]); };
  const lesson = lid => { if (lid) add('l', lid); };
  addEventListener('pagehide', () => flush(true));
  addEventListener('online', () => { flush(); flushReports(); });

  /* While offline, waiting messages can be handed to the service worker, which sends them when the connection is back even if
     the page is closed (Background Sync). Browsers without it keep them here and send them at the next visit. */
  async function handOver() {
    if (!on || !known || paused() || navigator.onLine || !('SyncManager' in window) || !navigator.serviceWorker || !navigator.serviceWorker.controller) return;
    const t = queue(), rep = get('meep:reports') || [], out = [];
    if (sharing() && (t.q.length || t.l.length)) out.push(['rpc/csca_tally_add', { p: { q: t.q.slice(0, 100), l: t.l.slice(0, 40) } }]);
    rep.forEach(r => out.push(['rpc/csca_report', { p_qid: qid.enc(r.id), p_reason: REASONS[r.kind] || 'other', p_note: r.text || null, p_lang: r.lang || null }]));
    if (!out.length) return;
    const db = await new Promise((ok, no) => { const r = indexedDB.open('meep-out', 1); r.onupgradeneeded = () => r.result.createObjectStore('q', { autoIncrement: true }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
    const reg = await navigator.serviceWorker.ready; await reg.sync.register('meep-out');
    await new Promise((ok, no) => { const x = db.transaction('q', 'readwrite'); out.forEach(o => x.objectStore('q').add({ url: BASE + '/rest/v1/' + o[0], key: KEY, body: JSON.stringify(o[1]) })); x.oncomplete = ok; x.onerror = () => no(x.error); });
    db.close();
    if (sharing()) put(TK, { q: t.q.slice(100), l: t.l.slice(40) }); if (rep.length) put('meep:reports', []);
    await reg.sync.register('meep-out');
  }
  addEventListener('offline', () => handOver().catch(() => { }));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') handOver().catch(() => { }); });

  /* ---------- what the admins publish (cached) ---------- */
  function cached(key, path, maxAge, soft) {
    const c = get(key);
    const fresh = c && Date.now() - c.t < maxAge;
    // only a complete list is kept: a failed or partial reply leaves the earlier copy (or nothing) in place
    const p = fresh || !on ? Promise.resolve(c ? c.v : []) : rest(path, { soft }).catch(e => { if (soft && e.message === 'HTTP 404') return []; throw e; }).then(v => { if (!Array.isArray(v)) throw new Error('bad reply'); put(key, { t: Date.now(), v }); return v; }).catch(() => (c ? c.v : []));
    return { now: c ? c.v : [], later: p };
  }

  /* extra questions: added to the bank when their chapter loads, like every other question */
  const added = new Set();
  let extra = [];
  function toQ(r, i) {
    const opt = Array.isArray(r.o) ? r.o : [];
    return {
      id: r.id, s: r.s, l: r.l, d: r.d || 2, q: r.q || {}, o: opt, a: r.a, e: r.e || undefined, _i: 1e6 + i, img: r.has_img ? 1 : undefined,
      src: r.past_paper ? { k: 'past', note: r.source || '', year: r.year || null } : { k: 'trial', by: 'academy', note: r.source || '' }
    };
  }
  /* a question's picture is fetched only when the question is on screen */
  const IMG = {};
  function img(id) { return IMG[id] = IMG[id] || cached('meep:ci:' + id, 'csca_questions?select=img&id=eq.' + encodeURIComponent(id), 7 * 86400000).later.then(r => (r && r[0] && r[0].img) || null).catch(() => { delete IMG[id]; return null; }); }
  function mergeExtra(units) {
    const MM = M(); if (!MM || !MM.CUR) return;
    const fresh = extra.filter(q => !added.has(q.id) && MM.CUR.lessonById[q.l] && (!units || units.has(MM.CUR.lessonById[q.l].u)));
    if (!fresh.length) return;
    fresh.forEach(q => { added.add(q.id); MM.QBY[q.id] = q; MM.BANK.push(q); });
    MM.BANK.sort((a, b) => a._i - b._i);
  }
  function loadedUnits() { const s = new Set(); if (window.CSCA) Object.keys(CSCA.M.units).forEach(u => { if (CSCA.ready({ units: [u] })) s.add(u); }); return s; }
  function startQuestions() {
    const r = cached('meep:cq', 'csca_questions?select=id,s,l,d,q,o,a,e,source,past_paper,year,has_img&status=eq.published&order=created_at', 6 * 3600000);
    const use = list => { extra = (list || []).filter(x => x && /^A-/.test(x.id)).map(toQ); mergeExtra(loadedUnits()); };
    use(r.now); r.later.then(list => { use(list); if (!get('meep:cq') && on) setTimeout(() => { const r2 = cached('meep:cq', 'csca_questions?select=id,s,l,d,q,o,a,e,source,past_paper,year,has_img&status=eq.published&order=created_at', 0); r2.later.then(use); }, 60000); });
    if (window.CSCA) CSCA.onAdd(arr => { const MM = M(); if (!MM || !MM.CUR || !arr.length) return; const u = new Set(arr.map(q => (MM.CUR.lessonById[q.l] || {}).u)); setTimeout(() => mergeExtra(u), 0); });
  }

  /* exams assembled by the admins, shown on the mock exams page */
  function exams() { return cached('meep:cx', 'csca_exams?select=id,s,title,note,minutes,qids&published=is.true&order=created_at.desc', 3 * 3600000); }

  /* announcements on the dashboard; a student can hide one */
  function announcements(el) {
    if (!el) return;
    const hidden = get('meep:annHide') || [];
    const draw = list => {
      const items = (list || []).filter(a => !hidden.includes(a.id) && (!a.ends_at || new Date(a.ends_at) > new Date())).slice(0, 3);
      el.innerHTML = items.map(a => '<div class="annc' + (a.level === 'important' ? ' imp' : '') + '" data-id="' + a.id + '"><span class="annc-i">' + (window.ICO ? ICO(a.level === 'important' ? 'megaphone' : 'bell') : '') + '</span><div><b>' + esc(L(a.title)) + '</b>' + (a.body ? '<p>' + esc(L(a.body)) + '</p>' : '') + (a.url ? '<a href="' + esc(a.url) + '"' + (/^https:/.test(a.url) ? ' target="_blank" rel="noopener"' : '') + '>' + T('التفاصيل', 'Details', '详情') + '</a>' : '') + '</div><button type="button" class="annc-x" aria-label="' + esc(T('إخفاء', 'Hide', '隐藏')) + '">' + (window.ICO ? ICO('x') : '×') + '</button></div>').join('');
      el.querySelectorAll('.annc-x').forEach(b => b.onclick = () => { const id = +b.parentNode.dataset.id; hidden.push(id); put('meep:annHide', hidden.slice(-50)); b.parentNode.remove(); });
    };
    const r = cached('meep:ann', 'csca_announcements?select=id,title,body,url,level,starts_at,ends_at&order=starts_at.desc&limit=5', 3600000);
    draw(r.now); r.later.then(list => { if (el.isConnected) draw(list); });
  }

  /* what the founder approved in the control center. Pictures are asked for only where they are printed. */
  const settings = () => cached('meep:fs', 'csca_settings?select=key,value&published=is.true&key=in.(founder_message,picks,studio,levels)', 6 * 3600000, true);
  const setting = k => ((get('meep:fs') || { v: [] }).v.find(x => x.key === k) || {}).value || null;
  const signature = () => cached('meep:fsig', 'csca_settings?select=value&published=is.true&key=eq.founder_signature', 86400000, true).later.then(v => (v && v[0] && v[0].value.img) || null).catch(() => null);
  function startSettings() { settings().later.then(() => { const s = setting('studio'); if (s && window.MEEP_STUDIO) MEEP_STUDIO.configure(s); levels(M().BANK); }); if (window.CSCA) CSCA.onAdd(a => levels(a)); }
  /* levels an admin corrected from real answers replace the first estimate */
  function levels(qs) { const s = setting('levels'), d = s && s.d; if (d && qs) qs.forEach(q => { const x = d[q.id]; if (x >= 1 && x <= 4) q.d = x; }); }
  /* calls that need the student's own account (certificates) */
  async function own(path, opt) {
    let tk = null;
    if (typeof window.MEEP_ADMIN_TOKEN === 'function') tk = window.MEEP_ADMIN_TOKEN();
    else if (window.MEEP_ACADEMY) { const c = await MEEP_ACADEMY.client(); const r = c && await c.auth.getSession(); tk = r && r.data && r.data.session && r.data.session.access_token; }
    if (!tk) throw Object.assign(new Error('signin'), { code: 'signin' });
    return rest(path, Object.assign({ soft: true }, opt, { headers: { Authorization: 'Bearer ' + tk } }));
  }
  function start() { startQuestions(); startSettings(); setTimeout(() => { flush(); flushReports(); }, 4000); }
  window.MEEP_CLOUD = { qid, on, rest, own, settings, setting, signature, img, report, answer, lesson, flush, exams, announcements, start, extraCount: () => extra.length };
  window.MEEP_ADMIN_API = Object.assign(window.MEEP_ADMIN_API || {}, { report });
})();
