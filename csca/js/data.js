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
  function unit(u) {
    const x = M.units[u]; if (!x) return Promise.resolve();
    return once('u:' + u, () => json(x.f).then(arr => { questions += arr.length; addHooks.forEach(f => f(arr)); }));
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
  function files(s) {
    const out = unitsOf(s).map(u => M.units[u].f);
    const names = ['les-' + s, 'sims'].concat(s === 'chinese' ? ['zh', 'words'] : []);
    const all = new Set(); const add = n => { if (all.has(n)) return; all.add(n); (M.deps[n] || []).forEach(add); };
    names.forEach(add);
    all.forEach(n => out.push(M.chunks[n]));
    out.push(M.idx);
    return out.filter(Boolean);
  }
  window.CSCA = { M, need, ready, unit, chunk, index, files, unitsOf, onAdd: f => addHooks.push(f), loadedQuestions: () => questions, SUBJ };
})();
