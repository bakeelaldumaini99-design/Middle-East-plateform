/* Makes the questions that need two or three laws one after another (what one law gives, the next needs).
   Usage: node tools/csca/bank/multi.js   Writes batches/<subject>-multi-001.json once; run again it only tops up missing chains.
   Every chain of laws is one idea: at most CAP questions of it are kept, so the number of ideas stays honest. */
'use strict';
const fs = require('fs'), path = require('path'), E = require('./engine.js'), { S } = E, DIR = path.join(__dirname, 'batches'), CAP = { 2: 2, 3: 1 };
const load = f => JSON.parse(fs.readFileSync(f, 'utf8')), IN = require('../syllabus.js').inside, full = { m: 'math', p: 'physics', c: 'chemistry' };
const blocked = new Set(fs.existsSync(path.join(__dirname, 'failed.json')) ? load(path.join(__dirname, 'failed.json')).map(x => x.id) : []);
const keys = new Set(load(path.join(__dirname, 'base.json')).map(q => q.key)), out = { math: [], physics: [], chemistry: [] }, n = {}, bad = {};
fs.readdirSync(DIR).filter(f => f.endsWith('.json')).forEach(f => load(path.join(DIR, f)).q.forEach(x => { const q = E.byId(x[0]); if (!q) return; keys.add(E.key(q)); if (/-multi-/.test(f)) { if (blocked.has(x[0])) return; out[q.s].push(x); n[E.family(q)] = (n[E.family(q)] || 0) + 1; } }));
let made = 0;
Object.keys(S.TPL).filter(c => full[c[0]] && IN(c)).forEach(c => S.TPL[c].forEach((t, ti) => { if (!t.R) return; [2, 3].forEach(m => { for (let s = 1; s <= 160; s++) {
  let q = null; try { q = S.build(c, ti, { seed: s * 53 + ti, merge: m, word: s % 3 }); } catch (e) { continue; } if (!q || !q.gen.cs.every(IN) || blocked.has(q.id)) continue;
  const f = E.family(q); if ((n[f] || 0) >= CAP[m]) continue; const k = E.key(q); if (keys.has(k)) continue;
  const again = E.byId(q.id), w = E.structure(q); if (!again || E.hash(again) !== E.hash(q)) w.push('not stable'); if (w.length) { w.forEach(x => { bad[x] = (bad[x] || 0) + 1; }); continue; }
  keys.add(k); n[f] = (n[f] || 0) + 1; out[q.s].push([q.id, E.hash(q)]); made++;
} }); }));
Object.keys(out).forEach(s => { if (out[s].length) fs.writeFileSync(path.join(DIR, s + '-multi-001.json'), '{"batch":"' + s + '-multi-1","n":' + out[s].length + ',"q":[\n' + out[s].map(x => JSON.stringify(x)).join(',\n') + '\n]}\n'); });
console.log('new', made, '·', Object.entries(out).map(([s, x]) => s + ' ' + x.length).join(', '), '· chains', Object.keys(n).length, bad);
