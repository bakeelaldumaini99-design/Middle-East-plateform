/* Proves the split data holds exactly the questions the old app loaded: same ids, same content, same order.
   Usage: node tools/csca/parity.js <old csca folder with the original index.html>   (e.g. a checkout of backup/before-csca-v2) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const OLD = process.argv[2], NEW = path.join(__dirname, '../../csca');
const h = o => crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex');
function oldQuestions() {
  const html = fs.readFileSync(path.join(OLD, 'index.html'), 'utf8');
  const list = [...html.matchAll(/<script src="(js\/[^"?]+)/g)].map(m => m[1]).filter(f => !/(app|features|academy|assistant)\.js$/.test(f));
  const win = { console, Math, Date, JSON, document: { createElement: () => ({ style: {} }), addEventListener() {} }, addEventListener() {}, navigator: {}, localStorage: { getItem: () => null, setItem() {} } };
  win.window = win; const ctx = vm.createContext(win);
  for (const f of list) vm.runInContext(fs.readFileSync(path.join(OLD, f), 'utf8'), ctx, { filename: f });
  return { qs: win.BANK.concat(win.QGEN.build()), sims: Object.keys(win.SIMS || {}).length, lessons: Object.keys(win.LESSONS || {}).length, figs: win.FIGS, passages: win.PASSAGES };
}
function newQuestions() {
  const D = JSON.parse(fs.readFileSync(path.join(NEW, 'data/manifest.json'), 'utf8'));
  let qs = [];
  for (const u of Object.keys(D.units)) qs = qs.concat(JSON.parse(fs.readFileSync(path.join(NEW, D.units[u].f), 'utf8')));
  qs.sort((a, b) => a._i - b._i);
  return { qs, D };
}
const o = oldQuestions(), n = newQuestions();
const strip = q => { const c = Object.assign({}, q); delete c._i; return c; };
let bad = 0;
if (o.qs.length !== n.qs.length) { console.log('COUNT differs', o.qs.length, n.qs.length); bad++; }
o.qs.forEach((q, i) => { const m = n.qs[i]; if (!m || m.id !== q.id || h(strip(q)) !== h(strip(m))) { if (bad++ < 5) console.log('DIFF at', i, q.id, m && m.id); } });
const figKeys = Object.keys(n.D.figs || {}); figKeys.forEach(k => { if (o.figs[k]('en') !== (typeof n.D.figs[k] === 'string' ? n.D.figs[k] : n.D.figs[k].en)) { bad++; console.log('FIG differs', k); } });
if (JSON.stringify(o.passages) !== JSON.stringify(n.D.passages)) { bad++; console.log('PASSAGES differ'); }
if (o.sims !== n.D.n.sims) { bad++; console.log('SIMS', o.sims, n.D.n.sims); }
if (o.lessons !== n.D.n.lessonContent) { bad++; console.log('LESSONS', o.lessons, n.D.n.lessonContent); }
const ex = n.qs.filter(q => q.src && q.src.k !== 'trial').length;
console.log(bad ? 'PARITY FAILED (' + bad + ')' : 'PARITY OK', '·', n.qs.length, 'questions,', ex, 'from exams/books,', n.qs.length - ex, 'platform-made ·', n.D.n.lessonContent, 'lessons ·', n.D.n.sims, 'simulations ·', figKeys.length, 'exam figures ·', Object.keys(n.D.passages).length, 'passages');
process.exitCode = bad ? 1 : 0;
