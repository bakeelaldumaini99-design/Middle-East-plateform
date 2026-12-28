'use strict';
/* A chapter file holds its questions in columns: first the short fields of every question, then the Arabic texts, the
   English and the Chinese ones. Similar questions stand next to each other, so the file is about half as large when
   compressed. The app reads it with the same unpack() (js/data.js). */
const LG = ['ar', 'en', 'zh'], fam = id => id.replace(/-[a-z0-9]+(-\d+)?$/, '');
exports.pack = qs => {
  const n = qs.slice().sort((x, y) => { const a = fam(x.id), b = fam(y.id); return a < b ? -1 : a > b ? 1 : 0; }), k = o => Object.keys(o || {}).filter(l => !LG.includes(l));
  n.forEach(q => { if (k(q.q).length || k(q.e).length) throw new Error('pack: unknown language in ' + q.id); });
  return { m: n.map(({ q, o, e, ...r }) => r), t: LG.map(l => n.map(q => [q.q[l], q.o.map(x => typeof x === 'object' ? x[l] : l === 'en' ? x : 0), q.e ? q.e[l] : undefined])) };
};
exports.unpack = f => f.m.map((r, i) => {
  const q = {}, e = {}, T = f.t.map(c => c[i]); LG.forEach((l, j) => { if (T[j][0] != null) q[l] = T[j][0]; if (T[j][2] != null) e[l] = T[j][2]; });
  return Object.assign(r, { q, o: T[1][1].map((en, k) => T[0][1][k] === 0 ? en : { ar: T[0][1][k], en, zh: T[2][1][k] }), e });
});
