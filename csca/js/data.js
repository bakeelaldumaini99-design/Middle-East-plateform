/* CSCA Academy — content loader.
   The app starts with the curriculum and the counts only (window.CSCA_DATA, written by tools/csca/build.js).
   Questions are fetched one chapter at a time, lessons one subject at a time, simulations and the word bank on demand.
   Everything fetched is kept by the service worker, so a chapter opened once also works offline. */
(function () {
  'use strict';
  const M = window.CSCA_DATA || { units: {}, chunks: {}, deps: {}, n: {} };
  const done = {}, pend = {}, addHooks = [];
  let questions = 0;
  /* exam figures (images) and Chinese reading passages travel in the manifest */
  window.FIGS = window.FIGS || {};
  Object.keys(M.figs || {}).forEach(k => { const v = M.figs[k]; window.FIGS[k] = lang => typeof v === 'string' ? v : v[lang] || v.en; });
  window.PASSAGES = Object.assign(window.PASSAGES || {}, M.passages || {});
  window.LESSONS = window.LESSONS || {}; // lesson chunks add to this same object

  function script(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.async = false;
      s.onload = () => res(); s.onerror = () => { s.remove(); rej(new Error('load ' + src)); };
      document.head.appendChild(s);
    });
  }
  function json(src) {
    return fetch(src, { credentials: 'same-origin' }).then(r => { if (!r.ok) throw new Error(r.status + ' ' + src); return r.json(); });
  }
  function once(key, fn) {
    if (done[key]) return Promise.resolve();
    if (!pend[key]) pend[key] = fn().then(() => { done[key] = 1; delete pend[key]; }, e => { delete pend[key]; throw e; });
    return pend[key];
  }
  /* a chapter file holds the questions in columns (tools/csca/pack.js), which compresses to half the size */
  const LG = ['ar', 'en', 'zh'];
  const unpack = f => Array.isArray(f) ? f : f.m.map((r, i) => {
    const q = {}, e = {}, T = f.t.map(c => c[i]); LG.forEach((l, j) => { if (T[j][0] != null) q[l] = T[j][0]; if (T[j][2] != null) e[l] = T[j][2]; });
    r.q = q; r.o = T[1][1].map((en, k) => T[0][1][k] === 0 ? en : { ar: T[0][1][k], en, zh: T[2][1][k] }); r.e = e; return r;
  });
  /* reading passages of the new Chinese questions; solution details (why each option is wrong, short way, givens) */
  const passages = () => M.pass ? once('pass', () => json(M.pass).then(p => { Object.assign(window.PASSAGES, p); })) : Promise.resolve();
  const X = {};
  const details = u => { const x = M.units[u]; return x && x.x ? once('x:' + u, () => json(x.x).then(d => { Object.keys(d.q).forEach(id => { const r = d.q[id], t = i => i == null || i < 0 ? null : d.t[i]; X[id] = { why: r.w.map(t), quick: t(r.k), name: t(r.n), given: (r.g || []).map(g => ({ n: t(g[0]), sym: g[1], t: g[2] })), ask: t(r.a), law: r.l || [] }; }); })) : Promise.resolve(); };
  const DEEP = {}, deep = () => M.deep ? once('deep', () => json(M.deep).then(d => { Object.assign(DEEP, d); })) : Promise.resolve();
  function unit(u) {
    const x = M.units[u]; if (!x) return Promise.resolve();
    return once('u:' + u, () => Promise.all([json(x.f), x.s === 'chinese' ? passages() : 0]).then(r => { const arr = unpack(r[0]); questions += arr.length; addHooks.forEach(f => f(arr)); }));
  }
  function chunk(name) {
    const f = M.chunks[name]; if (!f) return Promise.resolve();
    return once('c:' + name, () => Promise.all((M.deps[name] || []).map(chunk)).then(() => script(f)));
  }
  const unitsOf = s => Object.keys(M.units).filter(u => M.units[u].s === s);
  const SUBJ = ['math', 'physics', 'chemistry', 'chinese'];
  /* spec: { subj: [ids] (all chapters), units: [ids], les: [subject ids], sims: true, words: true, zh: true, admin: true, ch: [feature chunks] } */
  function need(spec) {
    spec = spec || {};
    const jobs = [];
    (spec.subj === 'all' ? SUBJ : spec.subj || []).forEach(s => unitsOf(s).forEach(u => jobs.push(unit(u))));
    (spec.units || []).forEach(u => jobs.push(unit(u)));
    (spec.les === 'all' ? SUBJ : spec.les || []).forEach(s => jobs.push(chunk('les-' + s)));
    if (spec.sims) jobs.push(chunk('sims'));
    if (spec.words) jobs.push(chunk('words'));
    if (spec.zh) jobs.push(chunk('zh'));
    if (spec.admin) jobs.push(chunk('admin'));
    (spec.ch || []).forEach(n => jobs.push(chunk(n)));
    return Promise.all(jobs);
  }
  function ready(spec) { // true when everything in spec is already loaded (render without a loader)
    spec = spec || {};
    const u = [].concat(...(spec.subj === 'all' ? SUBJ : spec.subj || []).map(unitsOf), spec.units || []);
    const c = (spec.les === 'all' ? SUBJ : spec.les || []).map(s => 'les-' + s).concat(spec.sims ? ['sims'] : [], spec.words ? ['words'] : [], spec.zh ? ['zh'] : [], spec.admin ? ['admin'] : [], spec.ch || []);
    return u.every(x => done['u:' + x] || !M.units[x]) && c.every(x => done['c:' + x] || !M.chunks[x]);
  }
  let idxP = null;
  function index() { // lesson → [[id, difficulty, exam?]] for every question, ~10 KB compressed
    if (!idxP) idxP = json(M.idx).catch(e => { idxP = null; throw e; });
    return idxP;
  }
  /* every chapter file of a subject, for "download for offline" */
  function files(s) { return parts(unitsOf(s), s, ['les-' + s, 'sims', 'tools', 'plot', 'board', 'coach']); }
  /* chapters (questions, with or without their solution details) and everything the pages around them need */
  function parts(us, s, more) {
    const out = [].concat(...us.map(u => [M.units[u].f, M.units[u].x])); if (s === 'chinese') out.push(M.pass);
    const names = (more || []).concat(['offpage', 'concepts', 'idea', 'series', 'studio', 'tutor', 'solve', 'scan']).concat(s === 'chinese' ? ['zh', 'words'] : []);
    const all = new Set(); const add = n => { if (all.has(n)) return; all.add(n); (M.deps[n] || []).forEach(add); };
    names.forEach(add);
    all.forEach(n => out.push(M.chunks[n]));
    out.push(M.idx, M.concepts, M.mocks, M.quality, M.match, M.deep, M.sizes, 'vendor/katex/katex.css', 'vendor/katex/katex.js');
    ['AMS-Regular', 'Main-Regular', 'Main-Bold', 'Main-Italic', 'Math-Italic', 'Size1-Regular', 'Size2-Regular', 'Size3-Regular', 'Size4-Regular'].forEach(f => out.push('vendor/katex/fonts/KaTeX_' + f + '.woff2'));
    return out.filter(Boolean);
  }
  window.CSCA = { M, X, DEEP, deep, details, need, ready, unit, chunk, index, files, parts, unitsOf, onAdd: f => addHooks.push(f), loadedQuestions: () => questions, SUBJ };
})();
