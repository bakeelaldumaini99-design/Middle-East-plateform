/* Makes studio questions in resumable batches until a subject reaches its target number of unique questions.
   Usage: node tools/csca/bank/make.js <math|physics|chemistry|chinese> [size of a batch, 100–250] [max batches this run]
   Each batch is one small file in tools/csca/bank/batches (question id + content hash). Stop at any time and run again:
   finished batches are read back and the work goes on after them. Nothing already in the bank is changed or repeated. */
'use strict';
const fs = require('fs'), path = require('path'), E = require('./engine.js'), { S, F } = E;
const subj = process.argv[2], SIZE = Math.max(100, Math.min(250, +process.argv[3] || 200)), MAX = +process.argv[4] || 99;
const TARGET = { math: 3500, physics: 2500, chemistry: 2000, chinese: 2100 }[subj]; if (!TARGET) throw new Error('subject?');
const DIR = path.join(__dirname, 'batches'), ROOT = path.join(__dirname, '../../../csca');
const load = f => JSON.parse(fs.readFileSync(f, 'utf8'));
/* the bank as it is without the batches (written by build.js --base) */
const base = load(path.join(__dirname, 'base.json')).filter(q => q.s === subj), REJ = path.join(__dirname, 'rejected-' + subj + '.json');
const rejected = fs.existsSync(REJ) ? load(REJ) : {}, blocked = fs.existsSync(path.join(__dirname, 'failed.json')) ? new Set(load(path.join(__dirname, 'failed.json')).map(x => x.id)) : new Set();
/* the target counts only questions on points that the published syllabus names (tools/csca/syllabus.js) */
const IN = require('../syllabus.js').inside, inKeys = new Set(base.filter(q => IN(q.c)).map(q => q.key));
const keys = new Set(base.map(q => q.key)), count = {}; base.forEach(q => { count[q.c] = (count[q.c] || 0) + 1; });
const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.startsWith(subj + '-')).sort() : [], used = {}, have = new Set(); let total = inKeys.size;
files.forEach(f => load(path.join(DIR, f)).q.forEach(x => { const q = E.byId(x[0]); have.add(x[0]); if (!q || blocked.has(x[0])) return; keys.add(E.key(q)); total++; count[q.gen.c] = (count[q.gen.c] || 0) + 1; const k = E.family(q); used[k] = (used[k] || 0) + 1; }));
const start = total;
/* how many variants of a form each law gives in the first round; small forms first so every idea is met in several ways */
const LIM = { ratio: 2, shape: 1, gread: 2, cmp: 1, pct: 1, need: 1, table: 1, geq: 1, rank: 1, 'true': 2, 'false': 2, err: 2, law: 1, unit: 1, rearr: 2 };
const dead = {}, FCAP = { count: 3, set: 3, order: 3, two: 3, 'true': 3, 'false': 3 };
const CAP = 6; // questions of one family at most (same idea, same form, other data)
/* Chinese: every question of the tables, in a mixed order, one batch after another */
if (subj === 'chinese') {
  const L = S.RNG(S.hash('bank-zh')).shuf(require('./zh.js').questions.filter(q => !have.has(q.id) && !blocked.has(q.id))); let out = [], n = files.length;
  const save = () => { if (!out.length || n - files.length >= MAX) return; n++; fs.writeFileSync(path.join(DIR, 'chinese-' + String(n).padStart(3, '0') + '.json'), '{"batch":"chinese-' + n + '","n":' + out.length + ',"q":[\n' + out.map(x => JSON.stringify(x)).join(',\n') + '\n]}\n'); out = []; };
  L.forEach(q => { const k = E.key(q), bad = E.structure(q); if (keys.has(k) || bad.length) { rejected[q.id] = keys.has(k) ? 'repeat' : bad.join(', '); return; } keys.add(k); total++; out.push([q.id, E.hash(q)]); if (out.length === SIZE) save(); }); save();
  fs.writeFileSync(REJ, JSON.stringify(rejected)); console.log('chinese before', start, 'now', total, 'rejected', Object.keys(rejected).length); process.exit(0);
}
const concepts = S.concepts().filter(c => c[0] === subj[0] && IN(c)), queue = {}, RNG = S.RNG(S.hash('bank-' + subj));
concepts.forEach(c => {
  const T = S.TPL[c], rounds = [];
  for (let round = 0; round < CAP; round++) {
    const per = T.map((t, ti) => {
      const L = [], asks = (t.R ? t.R.asks.length : t.asks) || 1; for (let a = 0; a < asks; a++) L.push({ c, ti, a, k: c + '/' + ti + '/base/' + a });
      const vs = F.variants(t), byF = {}; vs.forEach(([f, v]) => { (byF[f] = byF[f] || []).push(v); });
      Object.keys(byF).forEach(f => { const n = t.R ? LIM[f] || 1 : 99, V = byF[f]; V.slice(round * n, round * n + n).forEach(v => L.push({ c, ti, f, v, k: c + '/' + ti + '/' + f + '/' + v })); if (round && !(V.slice(round * n, round * n + n).length)) V.slice(0, n).forEach(v => L.push({ c, ti, f, v, k: c + '/' + ti + '/' + f + '/' + v })); });
      return RNG.shuf(L);
    });
    for (let i = 0; per.some(L => L.length > i); i++) per.forEach(L => { if (L[i]) rounds.push(L[i]); });
  }
  queue[c] = rounds;
});
function next(x) { // a new question of this family, or null
  if ((used[x.k] || 0) >= (FCAP[x.f] || CAP)) return null;
  if (dead[x.k]) return null; let none = 0;
  const from = 1 + (used[x.k] || 0) * 11;
  for (let s = from; s < from + 14; s++) {
    const q = x.f ? F.build(x.c, x.ti, x.f, x.v, s) : S.build(x.c, x.ti, { seed: s * 37 + x.a, ask: x.a, word: s % 3 }); if (!q && ++none === 3) { dead[x.k] = 1; return null; } if (!q || have.has(q.id) || blocked.has(q.id) || rejected[q.id]) continue;
    const k = E.key(q); if (keys.has(k)) { rejected[q.id] = 'repeat'; continue; }
    const again = E.byId(q.id); if (!again || E.hash(again) !== E.hash(q)) { rejected[q.id] = 'not stable'; continue; }
    const bad = E.structure(q); if (bad.length) { rejected[q.id] = bad.join(', '); continue; }
    keys.add(k); have.add(q.id); return q;
  }
  return null;
}
let nBatch = files.length ? Math.max(...files.map(f => +f.replace(/\D/g, ''))) : 0, done = 0;
const lessons = {}; concepts.forEach(c => { (lessons[c.split('.')[0]] = lessons[c.split('.')[0]] || []).push(c); });
const weight = c => 1; const lessonCount = l => lessons[l].reduce((a, c) => a + (count[c] || 0), 0);
while (total < TARGET && done < MAX) {
  const out = [];
  while (out.length < SIZE && total < TARGET) {
    // the lesson, then the concept, that has the fewest questions so far and still has something to give
    const open = concepts.filter(c => queue[c].length); if (!open.length) break;
    const c = open.sort((a, b) => (count[a] || 0) / weight(a) + lessonCount(a.split('.')[0]) / 12 - (count[b] || 0) / weight(b) - lessonCount(b.split('.')[0]) / 12 || (a < b ? -1 : 1))[0];
    let q = null; while (!q && queue[c].length) { const x = queue[c].shift(); q = next(x); if (q) { used[x.k] = (used[x.k] || 0) + 1; } }
    if (!q) continue; out.push([q.id, E.hash(q)]); total++; count[c] = (count[c] || 0) + 1;
  }
  if (!out.length) break;
  nBatch++; done++; const f = path.join(DIR, subj + '-' + String(nBatch).padStart(3, '0') + '.json');
  fs.writeFileSync(f, '{"batch":"' + subj + '-' + nBatch + '","n":' + out.length + ',"q":[\n' + out.map(x => JSON.stringify(x)).join(',\n') + '\n]}\n');
  fs.writeFileSync(REJ, JSON.stringify(rejected, null, 0)); console.log(path.basename(f), out.length, 'total', total);
  if (out.length < SIZE) break;
}
console.log(subj, 'before', start, 'now', total, 'target', TARGET, 'families used', Object.keys(used).length, 'rejected', Object.keys(rejected).length);
