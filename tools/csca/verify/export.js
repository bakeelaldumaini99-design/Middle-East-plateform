/* Writes every question of the bank to one JSONL file for verify.py. Usage: node tools/csca/verify/export.js <file>
   New questions (batches) carry the data they were asked with; the law table travels as plain LaTeX and names.
   The verifier never sees the solving functions of the studio: it reads the question like a student does. */
'use strict';
const fs = require('fs'), path = require('path'), E = require('../bank/engine.js'), D = path.join(__dirname, '../bank/batches'), out = fs.openSync(process.argv[2], 'w');
const laws = {}; Object.keys(E.S.TPL).forEach(c => E.S.TPL[c].forEach((t, i) => { if (t.R) laws[c + '/' + i] = { tex: t.R.tex, out: t.R.v[t.R.out].sym, vars: t.R.keys.map(k => ({ sym: t.R.v[k].sym, n: t.R.v[k].n.en, u: t.R.v[k].u || '', c: t.R.v[k].const ? t.R.consts[k] : null })) }; }));
/* fact tables: item text (English) and its class, or pairs that belong together */
const facts = {}, en = x => x.t.en; Object.keys(E.S.TPL).forEach(c => E.S.TPL[c].forEach((t, i) => { if (t.F) facts[c + '/' + i] = { cats: Object.fromEntries(Object.entries(t.F.cats).map(([k, v]) => [k, v.en])), items: t.F.all.map(x => [en(x), x.k]) }; else if (t.P) facts[c + '/' + i] = { rows: t.P.rows.map(r => [en(r.a), en(r.b)]) }; }));
fs.writeSync(out, JSON.stringify({ laws, facts }) + '\n');
fs.readdirSync(D).filter(f => f.endsWith('.json')).sort().forEach(f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')).q.forEach(([id, h]) => {
  const q = E.byId(id); if (!q) { fs.writeSync(out, JSON.stringify({ id, missing: 1 }) + '\n'); return; }
  const t = E.S.TPL[q.gen.c] && E.S.TPL[q.gen.c][q.gen.t]; fs.writeSync(out, JSON.stringify({ id, s: q.s, l: q.l, d: q.d, q: q.q, o: q.o, a: q.a, e: q.e, g: q.g, p: q.passage, f: q.gen.f || 'base', k: q.s === 'chinese' ? 'Z' : (q.gen.o || {}).merge ? 'M' : t.R ? 'R' : t.facts || t.F ? 'F' : t.P ? 'P' : 'X', c: q.gen.c, t: q.gen.t, ask: (q.gen.o || {}).ask || 0, given: q.gen.given || null, same: E.hash(q) === h, chain: (q.gen.o || {}).merge ? q.gen.fam.slice(6).split('>') : undefined }) + '\n');
}));
const base = process.argv[3]; if (base) JSON.parse(fs.readFileSync(base, 'utf8')).forEach(q => fs.writeSync(out, JSON.stringify(Object.assign({}, q, { old: 1, k: 'O', f: '' })) + '\n'));
fs.closeSync(out);
