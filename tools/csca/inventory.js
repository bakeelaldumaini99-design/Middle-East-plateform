/* Counts every piece of CSCA content (questions, sources, lessons, simulations, words) by loading the
   same script files the app loads, in the same order. Used before and after changes to prove nothing is lost.
   Usage: node tools/csca/inventory.js [--json] [--ids out.txt] */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '../../csca');
function scriptsFromIndex() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  return [...html.matchAll(/<script src="(js\/[^"?]+)/g)].map(m => m[1]);
}
function load(list) {
  const store = {};
  const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
  const el = () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, appendChild() {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] });
  const win = { localStorage: ls, navigator: { language: 'ar' }, location: { href: 'https://x/csca/', hash: '', search: '', pathname: '/csca/' },
    document: { documentElement: el(), createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, head: el(), body: el(), currentScript: null },
    addEventListener() {}, setTimeout: () => 0, clearTimeout() {}, console, Math, Date, JSON, URL, URLSearchParams, matchMedia: () => ({ matches: false, addEventListener() {} }) };
  win.window = win; win.self = win; win.globalThis = win;
  const ctx = vm.createContext(win);
  for (const f of list) {
    const code = fs.readFileSync(path.join(ROOT, f), 'utf8');
    try { vm.runInContext(code, ctx, { filename: f }); } catch (e) { if (!/app\.js|features\.js|academy\.js|assistant\.js/.test(f)) console.error('load error', f, e.message); }
  }
  return win;
}
const list = process.argv.includes('--files') ? process.argv[process.argv.indexOf('--files') + 1].split(',') : scriptsFromIndex().filter(f => !/(app|features|academy|assistant)\.js$/.test(f));
const W = load(list);
const B = W.BANK || [];
const by = (f) => B.reduce((o, q) => { const k = f(q); o[k] = (o[k] || 0) + 1; return o; }, {});
const C = W.CURRICULUM || {};
const subjects = (C.subjects || []);
const lessonIds = subjects.flatMap(s => (s.units || []).flatMap(u => u.lessons || []));
const out = {
  questions: B.length,
  uniqueIds: new Set(B.map(q => q.id)).size,
  bySubject: by(q => q.s),
  bySource: by(q => (q.src && q.src.k) || 'none'),
  byExam: by(q => (q.src && q.src.exam) || '-'),
  examSourced: B.filter(q => q.src && q.src.k === 'exam').length,
  withExplanation: B.filter(q => q.e && (q.e.ar || q.e.en)).length,
  exams: Object.keys(W.EXAMS || {}).length,
  curriculumLessons: lessonIds.length,
  lessonContent: Object.keys(W.LESSON_CONTENT || W.LESSONS || {}).length,
  sims: Object.keys(W.SIMS || {}).length,
  words: (W.WORDS && (Array.isArray(W.WORDS) ? W.WORDS.length : Object.keys(W.WORDS).length)) || 0,
};
if (process.argv.includes('--ids')) fs.writeFileSync(process.argv[process.argv.indexOf('--ids') + 1], B.map(q => q.id + '\t' + q.s + '\t' + q.a + '\t' + JSON.stringify(q.q).length).sort().join('\n'));
console.log(process.argv.includes('--json') ? JSON.stringify(out) : out);
