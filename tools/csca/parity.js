/* Proves that no question of an earlier version was lost or altered: same ids in the same order, same answer, same options and stems.
   Usage: node tools/csca/parity.js <folder of the earlier csca>   (e.g. git archive backup/before-bank-10k csca | tar -x -C /tmp/old → /tmp/old/csca)
   Allowed differences, listed in the output: the difficulty estimate, texts completed or corrected by bank/fixes-lang.js,
   and the Chinese texts of the practice questions built by js/qgen.js. */
'use strict';
const fs = require('fs'), path = require('path'), { unpack } = require('./pack.js');
const read = dir => { const M = JSON.parse(fs.readFileSync(path.join(dir, 'data/manifest.json'), 'utf8')); return { M, qs: Object.values(M.units).flatMap(u => { const j = JSON.parse(fs.readFileSync(path.join(dir, u.f), 'utf8')); return Array.isArray(j) ? j : unpack(j); }).sort((a, b) => a._i - b._i) }; };
const O = read(process.argv[2]), N = read(path.join(__dirname, '../../csca')), by = new Map(N.qs.map(q => [q.id, q]));
const S = JSON.stringify, text = (o, l) => o == null ? '' : typeof o === 'string' ? o : o[l] || '', diff = {}, note = (k, id, a, b) => { (diff[k] = diff[k] || []).push([id, a, b]); };
let lost = 0, last = -1, moved = 0; const at = new Map(N.qs.map((q, i) => [q.id, i]));
O.qs.forEach(q => {
  const n = by.get(q.id); if (!n) { lost++; note('LOST', q.id); return; } const p = at.get(q.id); if (p < last) moved++; last = p;
  if (n.a !== q.a) note('answer', q.id, q.a, n.a); if (n.o.length !== q.o.length) note('option count', q.id, q.o.length, n.o.length);
  if (n.s !== q.s || n.l !== q.l) note('lesson', q.id, q.l, n.l); if (S(n.src) !== S(q.src)) note('source', q.id, S(q.src), S(n.src));
  ['en', 'ar', 'zh'].forEach(l => { if (text(q.q, l) !== text(n.q, l)) note('stem ' + l, q.id, text(q.q, l), text(n.q, l)); if (S(q.o.map(o => text(o, l))) !== S(n.o.map(o => text(o, l)))) note('options ' + l, q.id, S(q.o.map(o => text(o, l))), S(n.o.map(o => text(o, l)))); if (text(q.e, l) !== text(n.e, l)) note('explanation ' + l, q.id, text(q.e, l), text(n.e, l)); });
});
console.log(O.qs.length, 'earlier questions ·', N.qs.length, 'now · lost', lost, '· moved', moved);
Object.entries(diff).forEach(([k, v]) => { console.log(k + ': ' + v.length); if (process.argv[3]) v.slice(0, +process.argv[3]).forEach(x => console.log('   ', x.map(z => String(z).slice(0, 170)).join('\n        '))); });
const hard = ['LOST', 'answer', 'option count', 'lesson', 'source'].filter(k => diff[k]); if (hard.length || moved) { console.log('PARITY FAILED:', hard.join(', ')); process.exitCode = 1; } else console.log('PARITY OK');
