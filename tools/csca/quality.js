'use strict';
/* The numbers of the bank, all counted from the questions themselves at build time: nothing here is typed by hand
   except BEFORE, the count of the bank before the extension (backup branch backup/before-bank-10k). */
const fs = require('fs'), path = require('path');
const BEFORE = { total: 4340, math: 2200, physics: 900, chemistry: 680, chinese: 560 };
const ENOUGH = 15; // approved questions a syllabus point needs to be called covered, together with a lesson
module.exports = function (x) {
  const { ALL, IQ, Y, QKEY, MK, LESSONS, solvedIds, review, failed, curated, generated, fresh, topics, dir } = x;
  const isNew = new Set(fresh.map(q => q.id)), S = {}, subj = ['math', 'physics', 'chemistry', 'chinese'];
  const mk = () => ({ rows: 0, uniq: new Set(), all: new Set(), ideas: new Set(), lv: [0, 0, 0, 0], ver: 0, chk: 0, rev: 0, add: 0, exam: 0 });
  subj.forEach(s => { S[s] = mk(); }); const tk = { s: new Set(), h: new Set() }, per = {}, plv = {}, pf = {}, form = {}, tp = {}, not = []; let uex = 0;
  ALL.forEach(q => {
    const c = IQ.cid[q.id], a = S[q.s], inn = Y.inside(c); a.rows++; a.all.add(QKEY[q.id]); if (isNew.has(q.id)) a.add++; if (q.src && q.src.k !== 'trial') a.exam++;
    if (!inn) { a.rev++; not.push(q.id); return; } if (a.uniq.has(QKEY[q.id])) not.push(q.id); else if (q.src && q.src.k !== 'trial') uex++;
    if (!a.uniq.has(QKEY[q.id])) { a.uniq.add(QKEY[q.id]); a.lv[q.d - 1]++; solvedIds.has(q.id) ? a.ver++ : a.chk++; per[c] = (per[c] || 0) + 1; (plv[c] = plv[c] || [0, 0, 0, 0])[q.d - 1]++; { const f = q.gen ? q.gen.f || 'base' : 'base'; (pf[c] = pf[c] || {})[f] = 1; } if (q.tk) tk[q.tk].add(QKEY[q.id]); if (q.tp) tp[q.tp] = (tp[q.tp] || 0) + 1; }
    a.ideas.add(IQ.root[q.id]); if (q.gen) form[q.gen.f || 'base'] = (form[q.gen.f || 'base'] || 0) + 1;
  });
  const cov = {}; subj.forEach(s => {
    const pts = []; Y.S[s].m.forEach((m, i) => m.p.forEach(p => { const n = p.c.reduce((t, c) => t + (per[c] || 0), 0), thin = p.c.filter(c => (per[c] || 0) < 5), les = [...new Set(p.c.map(c => c.split('.')[0]))]; pts.push({ m: i, ref: p.ref, n: p.n, o: p.o, q: n, c: p.c.map(c => [c, per[c] || 0]), l: les, les: les.every(l => LESSONS[l]) ? 1 : 0, lv: [0, 1, 2, 3].map(i => p.c.reduce((t, c) => t + (plv[c] || [0, 0, 0, 0])[i], 0)), f: [...new Set([].concat(...p.c.map(c => Object.keys(pf[c] || {}))))], ok: n >= ENOUGH && les.every(l => LESSONS[l]) ? 1 : 0, thin: thin.length }); }));
    const kp = pts.reduce((a, p) => a + p.c.length, 0), kpOk = pts.reduce((a, p) => a + p.c.filter(c => c[1] >= 5).length, 0);
    cov[s] = { mods: Y.S[s].m.map(m => m.n), pts, pct: Math.round(pts.filter(p => p.ok).length / pts.length * 1000) / 10, kp, kpOk, kpPct: Math.round(kpOk / kp * 1000) / 10 };
  });
  const T = a => { const [ar, en, zh] = a.split('|'); return { ar, en, zh }; }, rowsOf = c => ALL.filter(q => IQ.cid[q.id] === c).length;
  const rej = {}; subj.forEach(s => { const f = path.join(dir, 'rejected-' + s + '.json'), r = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; rej[s] = { n: Object.keys(r).length, repeat: Object.values(r).filter(v => v === 'repeat').length }; });
  const tot = k => subj.reduce((a, s) => a + S[s][k], 0), size = k => subj.reduce((a, s) => a + S[s][k].size, 0), lv = [0, 1, 2, 3].map(i => subj.reduce((a, s) => a + S[s].lv[i], 0));
  const V = JSON.parse(fs.readFileSync(path.join(dir, 'verify.json'), 'utf8')), famN = {}; ALL.forEach(q => { const r = IQ.root[q.id]; famN[r] = (famN[r] || 0) + 1; });
  return {
    sum: { before: BEFORE, total: ALL.length, exam: uex, curated: curated.length, generated: generated.length, added: fresh.length, unique: size('uniq'), uniqueAll: size('all'), ideas: size('ideas'), copies: ALL.length - size('all'), similar: Object.values(famN).filter(n => n > 1).reduce((a, n) => a + n, 0), lv },
    status: { published: ALL.length, verified: tot('ver'), checked: tot('chk'), review: tot('rev') + review.length, drift: review.length, rejected: Object.values(rej).reduce((a, r) => a + r.n, 0) + failed.length, failed: failed.length, draft: 0, human: 0 },
    subj: Object.fromEntries(subj.map(s => [s, { rows: S[s].rows, unique: S[s].uniq.size, ideas: S[s].ideas.size, lv: S[s].lv, verified: S[s].ver, checked: S[s].chk, review: S[s].rev, added: S[s].add, exam: S[s].exam, before: BEFORE[s], rejected: rej[s] }])),
    tracks: { s: tk.s.size, h: tk.h.size }, topics: Object.keys(topics).map(k => [k, topics[k], tp[k] || 0]), form, forms: Object.assign({ base: { ar: 'سؤال مباشر أو تطبيقي', en: 'Direct or applied question', zh: '直接或应用题' } }, Object.fromEntries(Object.keys(form).filter(f => f !== 'base').map(f => [f, require('./bank/engine.js').F.FORMS[f].name]))), verify: V, enough: ENOUGH, cov,
    review: Object.keys(Y.REVIEW).map(c => ({ c, why: T(Y.REVIEW[c]), n: rowsOf(c) })), mocks: MK.stat,
    not // ids that are stored but not counted: repeated copies and questions outside the published syllabus
  };
};
