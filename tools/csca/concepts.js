'use strict';
/* Question intelligence, computed at build time from the bank itself:
   - one concept per question (tools/csca/concepts/*.js holds the concepts and their recognition rules)
   - groups of repeated questions: the same question again, and the same idea with other numbers or wording
   - how often each concept appeared in the documented past papers (dated recalled/official papers only;
     mock papers, workbooks, translations, repeated copies inside a paper and platform-made questions never count)
   The questions themselves are not touched. */
const L3 = a => ({ ar: a[0], en: a[1], zh: a[2] });
function load() {
  const list = [];
  const C = (les, key, name, laws, match, sign, mistake, fast, x) => {
    x = x || {};
    list.push({ id: les + '.' + key, l: les, n: L3(name), f: [].concat(laws), match, r: L3(sign), m: L3(mistake), t: L3(fast), k: x.k, pre: x.pre || [], last: !!x.last });
  };
  ['math', 'physics', 'chemistry', 'chinese'].forEach(s => require('./concepts/' + s)(C));
  const ids = new Set();
  list.forEach(c => { if (ids.has(c.id)) throw new Error('concept twice: ' + c.id); ids.add(c.id); });
  list.forEach(c => c.pre.forEach(p => { if (!ids.has(p)) throw new Error('concept ' + c.id + ': unknown prerequisite ' + p); }));
  return list;
}
const txt = q => ((q.q && (q.q.en || '')) + ' ' + ((q.q && q.q.zh) || '')).replace(/\s+/g, ' ');
const optTxt = q => (q.o || []).map(o => typeof o === 'string' ? o : (o.en || o.zh || '')).join(' ; ');
/* checked by hand where the wording alone misleads the rules */
const FIX = { };
function classify(q, of) {
  const cs = of[q.l]; if (!cs) return null;
  if (q.gen && q.gen.c) { const g = cs.find(c => c.id === q.gen.c); if (g) return g; }
  if (FIX[q.id]) return cs.find(c => c.id === FIX[q.id]);
  if (q.k) { const m = cs.filter(c => c.k && c.k.includes(q.k)); if (m.length) return m.find(c => c.match && c.match.test(txt(q))) || m[0]; }
  const t = txt(q);
  return cs.find(c => !c.last && c.match && c.match.test(t)) || cs.find(c => c.last) || cs[cs.length - 1];
}
/* wording without spaces, punctuation or maths markup */
const norm = s => String(s || '').toLowerCase().replace(/\\(?:text|mathrm|u|ce|frac|dfrac|sqrt|left|right|quad|,|;)/g, '').replace(/[\s$.,;:?!'"“”‘’()\[\]{}\\_،؟。，？！（）-]+/g, '');
const skeleton = s => String(s || '').toLowerCase().replace(/\d+(?:\.\d+)?/g, '#').replace(/[^a-z#\u4e00-\u9fff]+/g, ' ').trim();
function groups(all, cid) {
  const parent = {}; const find = x => { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; };
  const same = {}, by = {};
  all.forEach(q => {
    parent[q.id] = q.id;
    const key = q.l + '|' + norm(txt(q)) + '|' + (q.o || []).map(o => norm(typeof o === 'string' ? o : (o.en || o.zh))).sort().join('~') + (q.fig || '') + (q.passage || '');
    (same[key] = same[key] || []).push(q.id);
    const c = cid[q.id]; if (c) (by[c] = by[c] || []).push(q);
  });
  /* studio questions know their family: same idea, same way of asking, other data */
  const fk = {}; all.forEach(q => { if (!q.gen) return; const k = q.gen.fam || q.gen.c + '/' + q.gen.t + '/base/' + ((q.gen.o && q.gen.o.ask) || 0); if (fk[k]) parent[find(q.id)] = find(fk[k]); else fk[k] = q.id; });
  Object.values(by).forEach(list0 => {
    const list = list0.filter(q => !q.gen);
    const tok = list.map(q => { const w = skeleton((q.q && q.q.en) || (q.q && q.q.zh)).split(' ').filter(Boolean); return { q, w: new Set(w), n: w.length }; });
    for (let i = 0; i < tok.length; i++) for (let j = i + 1; j < tok.length; j++) {
      const a = tok[i], b = tok[j]; if (a.q.fig !== b.q.fig && (a.q.fig || b.q.fig)) continue; if (a.q.passage || b.q.passage) continue;
      if (Math.min(a.n, b.n) < 3) { if (a.n !== b.n || [...a.w].join(' ') !== [...b.w].join(' ') || norm(a.q.q.en) !== norm(b.q.q.en)) continue; parent[find(a.q.id)] = find(b.q.id); continue; }
      let hit = 0; a.w.forEach(x => { if (b.w.has(x)) hit++; });
      if (hit / (a.w.size + b.w.size - hit) >= 0.72) parent[find(a.q.id)] = find(b.q.id);
    }
  });
  const fam = {}; all.forEach(q => { const r = find(q.id); (fam[r] = fam[r] || []).push(q.id); });
  const root = {}; all.forEach(q => { root[q.id] = find(q.id); });
  return { root, fam0: fam, dup: Object.values(same).filter(g => g.length > 1), fam: Object.values(fam).filter(g => g.length > 1) };
}
module.exports = function (all, EXAMS, idxOrder) {
  const list = load(), of = {}, num = {};
  list.forEach((c, i) => { (of[c.l] = of[c.l] || []).push(c); num[c.id] = i; });
  const Y = require('./syllabus.js'); list.forEach(c => { if (Y.REVIEW[c.id]) c.rv = 1; else if (Y.at[c.id]) c.y = Y.at[c.id].split(' ')[1]; else throw new Error('concept without a syllabus point: ' + c.id); });
  const byId = {}; all.forEach(q => { byId[q.id] = q; });
  const cid = {}, missing = new Set();
  all.forEach(q => {
    // a platform-made variant belongs to the same concept as the exam question it was made from
    const src = q.src && q.src.var && byId[q.src.var] && byId[q.src.var].l === q.l ? byId[q.src.var] : q;
    const c = classify(src, of); if (!c) missing.add(q.l); else cid[q.id] = c.id;
  });
  if (missing.size) throw new Error('lessons without concepts: ' + [...missing].join(', '));
  const g = groups(all, cid);
  const twin = {}; g.dup.forEach((a, i) => a.forEach(id => { twin[id] = i + 1; }));
  /* documented papers */
  const papers = {}; // subject → [exam ids], oldest first
  const dated = Object.keys(EXAMS).filter(k => ['recalled', 'official'].includes(EXAMS[k].kind)).sort((a, b) => String(EXAMS[a].date).localeCompare(String(EXAMS[b].date)));
  const seen = new Set(), hit = {};
  all.forEach(q => {
    const ex = q.src && q.src.k !== 'trial' && q.src.exam; if (!ex || !dated.includes(ex)) return;
    (papers[q.s] = papers[q.s] || new Set()).add(ex);
    if (twin[q.id]) { const key = ex + '|' + twin[q.id]; if (seen.has(key)) return; seen.add(key); }
    const h = hit[cid[q.id]] = hit[cid[q.id]] || {}; h[ex] = (h[ex] || 0) + 1;
  });
  Object.keys(papers).forEach(s => { papers[s] = dated.filter(k => papers[s].has(k)); });
  const subjOf = {}; all.forEach(q => { subjOf[q.l] = q.s; });
  const per = {}; all.forEach(q => { const c = per[cid[q.id]] = per[cid[q.id]] || { n: 0, e: 0, d: 0 }; c.n++; c.d += q.d || 2; if (q.src && q.src.k !== 'trial') c.e++; });
  const out = list.map(c => {
    const p = per[c.id] || { n: 0, e: 0, d: 0 }, h = hit[c.id] || {}, P = papers[subjOf[c.l]] || [];
    const app = P.reduce((a, k) => a + (h[k] || 0), 0), np = P.filter(k => h[k]).length, pct = P.length ? np / P.length : 0;
    const cls = P.length < 3 ? 'na' : !np ? 'none' : pct >= 0.8 ? 'vh' : pct >= 0.6 ? 'h' : pct >= 0.3 ? 'm' : 'l';
    return Object.assign(c.y ? { y: c.y } : {}, c.rv ? { rv: 1 } : {}, { id: c.id, l: c.l, n: c.n, f: c.f, r: c.r, m: c.m, t: c.t, pre: c.pre, q: p.n, e: p.e, d: p.n ? Math.round(p.d / p.n * 10) / 10 : 2, h: P.map(k => h[k] || 0), a: app, p: np, cls });
  });
  const map = {}; Object.keys(idxOrder).forEach(l => { map[l] = idxOrder[l].map(x => of[l].findIndex(c => c.id === cid[x[0]]).toString(36)).join(''); });
  return { data: { v: 1, papers, c: out, map, dup: g.dup, fam: g.fam }, cid, list, root: g.root, papers, stats: { ideas: Object.keys(g.fam0).length, concepts: out.length, used: out.filter(c => c.q).length, dupGroups: g.dup.length, dupExtra: g.dup.reduce((a, x) => a + x.length - 1, 0), families: g.fam.length, inFamilies: g.fam.reduce((a, x) => a + x.length, 0) } };
};
