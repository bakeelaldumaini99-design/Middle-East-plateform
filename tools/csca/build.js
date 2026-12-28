/* CSCA Academy build — splits the content into small files the app loads only when needed.
   Reads csca/sources.json, runs the content in a sandbox (same code the app used to load all at once), then writes:
     csca/data/q/<unit>.<hash>.json   questions of one chapter (curated + generated), in their original order
     csca/data/idx.<hash>.json        id → lesson, difficulty and source kind, for the dashboard without loading questions
     csca/dist/<chunk>.<hash>.js      lessons per subject, simulations, Chinese data, word bank
     csca/dist/core.<hash>.js         the app (config, i18n, maths renderer, curriculum, app modules), minified
     csca/dist/app.<hash>.css         the styles, minified
   and points csca/index.html at the new files. Running it twice without changes writes nothing.
   Usage: node tools/csca/build.js [--check]   (--check: report what would change, write nothing) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.join(__dirname, '../../csca');
const SRC = JSON.parse(fs.readFileSync(path.join(ROOT, 'sources.json'), 'utf8'));
const CHECK = process.argv.includes('--check');
let esbuild = null;
try { esbuild = require('esbuild'); } catch (e) { try { esbuild = require(path.join(cp.execSync('npm root -g').toString().trim(), 'esbuild')); } catch (e2) { /* plain concatenation */ } }

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const hash = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10);
const written = [];
function put(rel, body) {
  const f = path.join(ROOT, rel);
  if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === body) return;
  written.push(rel);
  if (CHECK) return;
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body);
}
function prune(dir, keep) { // remove old hashed files of this build
  const d = path.join(ROOT, dir); if (!fs.existsSync(d)) return;
  for (const n of fs.readdirSync(d)) if (/\.[0-9a-f]{10}\.(json|js|css)$/.test(n) && !keep.has(dir + '/' + n)) { written.push('rm ' + dir + '/' + n); if (!CHECK) fs.unlinkSync(path.join(d, n)); }
}

/* ---------- 1. run the content in a sandbox ---------- */
const store = {};
const el = () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, appendChild() {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getContext: () => null });
const win = { console, Math, Date, JSON, URL, URLSearchParams, navigator: { language: 'ar' }, location: { href: 'https://middleeast.stream/csca/', hash: '', search: '', pathname: '/csca/' },
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  document: { documentElement: el(), createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, head: el(), body: el() },
  addEventListener() {}, setTimeout: () => 0, clearTimeout() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
win.window = win; win.self = win; win.globalThis = win;
const ctx = vm.createContext(win);
const LES_ALL = [].concat(...Object.values(SRC.lessons));
const run = f => vm.runInContext(read(f), ctx, { filename: f });
[].concat(SRC.core, SRC.zh, LES_ALL, SRC.sims).forEach(run);
const figsBefore = new Set(Object.keys(win.FIGS || {}));
SRC.bank.forEach(run);
/* figures that bank files add (exam images) become plain HTML in the manifest */
const bankFigs = {};
Object.keys(win.FIGS || {}).filter(k => !figsBefore.has(k)).forEach(k => {
  const f = win.FIGS[k], a = f('ar'), e = f('en'), z = f('zh');
  bankFigs[k] = a === e && e === z ? e : { ar: a, en: e, zh: z };
});
[SRC.generator].concat(SRC.words).forEach(run);
const CUR = win.CURRICULUM, EXAMS = win.EXAMS || {};
const curated = win.BANK.slice(), generated = win.QGEN.build();
/* completed translations and option formulas that were wrapped twice ($\\ce{$...$}$) */
const FIX = require('./bank/fixes-lang.js'); let fixN = 0;
curated.forEach(q => {
  const f = FIX[q.id]; const un = s => typeof s === 'string' ? s.replace(/^\$\\ce\{\$(.*)\$\}\$$/, '$$$1$$') : s;
  q.o = q.o.map(x => typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, un(v)])) : un(x));
  if (!f) return; fixN++;
  if (f.q) q.q = Object.assign({}, q.q, f.q); if (f.e) q.e = Object.assign({}, q.e, f.e);
  if (f.o) { let n = 0; q.o = q.o.map(x => { const en = typeof x === 'object' ? x.en : x, z = f.o[en]; if (!z) return x; n++; const w = typeof z === 'object' ? z : { zh: z }; return Object.assign(typeof x === 'object' ? Object.assign({}, x) : { en, ar: en }, w); }); if (n !== Object.keys(f.o).length) throw new Error('fixes-lang: option not found in ' + q.id); }
});
if (fixN !== Object.keys(FIX).length) throw new Error('fixes-lang: unknown question');
/* why every other option is wrong, for the questions that were written before the bank stored it. The answers are worked
   out again there from the stem; a difference stops the build. */
const WHY = {}, WHYST = {};
{ const Y = require('./why'), a = Y.templates(generated, win.QGEN.meta, win), b = Y.notes(curated), c = Y.solved(curated); Object.assign(WHY, a.why, b.why, c.why); WHYST.solved = c.st.done; { const no = curated.concat(generated).filter(q => !WHY[q.id]); if (no.length) throw new Error('no reasons for the wrong options of ' + no.length + ' questions: ' + no.slice(0, 5).map(q => q.id).join(', ')); } WHYST.templates = a.st.done; WHYST.replaced = a.st.replaced; WHYST.papers = b.st.done; if (b.st.part.length) throw new Error('why/notes: an option has no reason in ' + b.st.part.join(', ')); }
/* --base: the bank without the batches of tools/csca/bank, for the tool that makes new batches */
if (process.argv.includes('--base')) {
  const E = require('./bank/engine.js'), idx0 = {}; curated.concat(generated).forEach(q => { (idx0[q.l] = idx0[q.l] || []).push([q.id]); });
  const K = require('./concepts')(curated.concat(generated), EXAMS, idx0); // which concept each existing question tests
  fs.writeFileSync(path.join(__dirname, 'bank/base.json'), JSON.stringify(curated.concat(generated).map(q => ({ id: q.id, s: q.s, l: q.l, c: K.cid[q.id], key: E.key(q) }))));
  if (process.env.CSCA_OLD) fs.writeFileSync(process.env.CSCA_OLD, JSON.stringify(curated.concat(generated))); // the older questions in full, for tools/csca/verify
  console.log('base written: ' + (curated.length + generated.length)); process.exit(0);
}
/* the questions of tools/csca/bank/batches: rebuilt from their ids. A question whose content no longer matches the
   stored fingerprint, or that failed the independent check, goes to the review list and is not published. */
const BANK = require('./bank/engine.js'), BD = path.join(__dirname, 'bank/batches'), fresh = [], review = [];
const jsonOf = (f, d) => { const p = path.join(__dirname, 'bank', f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : d; };
const failed = jsonOf('failed.json', []), failedIds = new Set(failed.map(x => x.id)), solvedIds = new Set(jsonOf('solved.json', []));
Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, 'why/mb.json'), 'utf8')).q).forEach(id => solvedIds.add(id)); // solved again by why/mb/run.py
fs.readdirSync(BD).filter(f => f.endsWith('.json')).sort().forEach(f => JSON.parse(fs.readFileSync(path.join(BD, f), 'utf8')).q.forEach(([id, h]) => {
  const q = BANK.byId(id); if (!q || BANK.hash(q) !== h || failedIds.has(id)) { review.push(id); return; }
  fresh.push(q);
}));
const ALL = curated.concat(generated, fresh);
const LEVELS = require('./level.js')(ALL); // difficulty 1–4, one internal rule for old and new questions
const PASS = Object.assign({}, require('./bank/zh.js').passages);
ALL.forEach((q, i) => { q._i = i; });

/* ---------- 2. questions per chapter ---------- */
const unitOf = {}, subjOf = {};
CUR.subjects.forEach(s => s.units.forEach(u => u.lessons.forEach(l => { unitOf[l.id] = u.id; subjOf[l.id] = s.id; })));
/* the solution details of the new questions (why each option is wrong, short way, givens) travel in a second file per
   chapter, read when a solution is opened. Texts that repeat are stored once. */
const slim = q => { if (!q.gen) return solvedIds.has(q.id) ? Object.assign({}, q, { v: 1 }) : q; const o = Object.assign({}, q); o.gen = { c: q.gen.c }; if (q.gen.f) o.gen.f = q.gen.f; if (q.gen.fam) o.gen.fam = q.gen.fam; o.sc = q.gen.secs; if (solvedIds.has(q.id)) o.v = 1; return o; };
const SLIP = require('./why/slip.js');
const extra = qs => {
  const T = [], at = {}, put1 = x => { if (!x) return -1; const k = JSON.stringify(x); if (!(k in at)) { at[k] = T.length; T.push(x.ar === x.en && x.en === x.zh ? x.en : x); } return at[k]; }, out = {};
  qs.forEach(q => { const g = q.gen; if (!g) { if (WHY[q.id]) out[q.id] = { w: WHY[q.id].map((w, i) => put1(SLIP(q, w, i))), k: -1 }; return; } const r = { w: g.why.map((w, i) => put1(SLIP(q, w, i))), k: put1(g.quick) }; if (g.name && g.name.en) r.n = put1(g.name); if (g.given) r.g = g.given.map(x => [put1(x.n), x.sym, x.t]); if (g.ask) r.a = put1(g.ask); if (g.law && g.law.length) r.l = g.law; out[q.id] = r; });
  return { t: T, q: out };
};
const byUnit = {}; const orphan = [];
ALL.forEach(q => { const u = unitOf[q.l]; if (!u) orphan.push(q.id); else (byUnit[u] = byUnit[u] || []).push(q); });
if (orphan.length) throw new Error('questions without a curriculum lesson: ' + orphan.slice(0, 5).join(', '));
const ids = new Set(); ALL.forEach(q => { if (ids.has(q.id)) throw new Error('duplicate id ' + q.id); ids.add(q.id); });
const passBody = JSON.stringify(PASS), passRel = 'data/passages.' + hash(passBody) + '.json'; put(passRel, passBody);

/* id index: lesson → [[id, difficulty, 1 if from an exam/book source]] */
const idx = {};
ALL.forEach(q => { (idx[q.l] = idx[q.l] || []).push([q.id, q.d || 2, q.src && q.src.k !== 'trial' ? 1 : 0]); });
const idxBody = JSON.stringify(idx), idxRel = 'data/idx.' + hash(idxBody) + '.json';
put(idxRel, idxBody);
/* concepts: which idea each question tests, repeated questions, frequency in the documented papers */
const IQ = require('./concepts')(ALL, EXAMS, idx);
/* which Chinese test a question belongs to: new ones say it, exam papers by their name, science terms and humanities by
   lesson; the general questions are shared out so that both tests have the same number */
{
  const z = ALL.filter(q => q.s === 'chinese'), n = { s: 0, h: 0 }, free = [];
  z.forEach(q => { const ex = String((q.src && q.src.exam) || ''); if (!q.tk) q.tk = /zh-h$/.test(ex) || q.l === 'z-hum' ? 'h' : /zh-s$/.test(ex) || q.l === 'z-sci' ? 's' : undefined; if (q.tk) n[q.tk]++; else free.push(q); });
  const pt = {}; free.forEach(q => { const k = q.passage || q.id; if (!pt[k]) { pt[k] = n.s <= n.h ? 's' : 'h'; } q.tk = pt[k]; n[q.tk]++; });
}
const PACK = require('./pack.js'), keep = new Set(), keepX = new Set(), units = {};
for (const s of CUR.subjects) for (const u of s.units) {
  const qs = byUnit[u.id] || []; if (!qs.length) continue;
  const body = JSON.stringify(PACK.pack(qs.map(slim))), ex = JSON.stringify(extra(qs)), xrel = 'data/x/' + u.id + '.' + hash(ex) + '.json';
  const rel = 'data/q/' + u.id + '.' + hash(body) + '.json';
  put(rel, body); keep.add(rel); units[u.id] = { s: s.id, f: rel, n: qs.length };
  if (qs.some(q => q.gen || WHY[q.id])) { put(xrel, ex); keepX.add(xrel); units[u.id].x = xrel; }
}
prune('data/q', keep); prune('data/x', keepX);
const Y = require('./syllabus.js'), QKEY = {}; ALL.forEach(q => { QKEY[q.id] = BANK.key(q); });
const typeOf = q => { const c = IQ.cid[q.id]; const r = (Y.at[c] || '').split(' ')[1]; if (r && r[0] === '1') return r; const k = q.id.startsWith('ZA-') ? q.id.split('-')[1] : ''; return { pin: '1.1', fill: '1.2', def: '1.3', mean: '1.3', odd: '1.3', cloze: '1.4', read: '1.6' }[k] || (q.passage ? '1.6' : '1.3'); };
const DATED = new Set([].concat(...Object.values(IQ.papers)));
const paperInfo = q => ({ ref: (q.s === 'chinese' ? typeOf(q) + '|' : '') + ((Y.at[IQ.cid[q.id]] || '').split(' ')[1] || ''), type: q.s === 'chinese' ? typeOf(q) : '', key: QKEY[q.id], fam: IQ.root[q.id], dated: !!(q.src && DATED.has(q.src.exam)), ok: Y.inside(IQ.cid[q.id]) });
/* six classes: copy, numeric variant, conceptual variant, reverse, several ideas, unique */
const CLS = require('./classes.js')(ALL, IQ, QKEY, win.QGEN.meta, g => { const t = (BANK.S.TPL[g.c] || [])[g.t]; return !!(t && t.R && t.R.asks[g.o.ask] && t.R.asks[g.o.ask] !== t.R.out); });
if (process.env.CSCA_CLS) fs.writeFileSync(process.env.CSCA_CLS, JSON.stringify(ALL.map(q => [q.id, CLS[q.id], q.q.en, IQ.cid[q.id]])));
const MK = require('./mocks.js')(ALL, paperInfo), DONE = require('./completed.js')(ALL, paperInfo, win.EXAMS);
const mockBody = JSON.stringify({ v: 1, papers: MK.papers, stat: MK.stat, done: DONE }), mockRel = 'data/mocks.' + hash(mockBody) + '.json'; put(mockRel, mockBody);
const simsOf = {}; CUR.subjects.forEach(s => s.units.forEach(u => u.lessons.forEach(l => { const a = simsOf[l.id] = new Set(l.sim ? [l.sim] : []); (((win.LESSONS || {})[l.id] || {}).sec || []).forEach(x => { if (x.sim) a.add(x.sim); }); })));
Object.keys(win.SIMS || {}).forEach(k => ((win.SIMS[k].les) || []).forEach(l => simsOf[l] && simsOf[l].add(k)));
{ const K = { unique: 'u', multi: 'm', reverse: 'r', concept: 'c', numeric: 'n', exact: 'x' }; IQ.data.cls = {}; Object.keys(idx).forEach(l => { IQ.data.cls[l] = idx[l].map(x => K[CLS[x[0]]]).join(''); }); IQ.data.clsN = require('./classes.js').NAMES; }
const QUAL = require('./quality.js')({ ALL, IQ, Y, QKEY, MK, CUR, LESSONS: win.LESSONS || {}, solvedIds, review, failed, curated, generated, fresh, CLS, simsOf, topics: require('./bank/zh.js').topics, LEVELS, dir: path.join(__dirname, 'bank') });
const qualBody = JSON.stringify(QUAL), qualRel = 'data/quality.' + hash(qualBody) + '.json'; put(qualRel, qualBody);
const conBody = JSON.stringify(IQ.data), conRel = 'data/concepts.' + hash(conBody) + '.json';
put(conRel, conBody);

/* the word model that finds the concept of a typed or scanned question (js/match.js), learned from the classified bank */
const MT = require(path.join(ROOT, 'js/match.js')), IDXC = {}; IQ.data.c.forEach((c, i) => { IDXC[c.id] = i; });
const mdocs = []; ALL.forEach(q => { const c = IQ.cid[q.id]; if (c == null) return; ['ar', 'en', 'zh'].forEach(l => { if (q.q[l]) mdocs.push({ c: IDXC[c], t: q.q[l] + ' ' + q.o.map(o => typeof o === 'object' ? o[l] || '' : o).join(' ; ') }); }); });
IQ.data.c.forEach((c, i) => ['ar', 'en', 'zh'].forEach(l => mdocs.push({ c: i, t: [c.n[l], c.r[l], c.f.join(' ')].join(' '), w: 2 })));
const matchStr = JSON.stringify(MT.train(mdocs, IQ.data.c.length, 200)), matchRel = 'data/match.' + hash(matchStr) + '.json'; put(matchRel, matchStr); 
/* the advanced level of an explanation: where the rule comes from and when it stops being valid, one text per concept */
const DEEP = {}; fs.readFileSync(path.join(__dirname, 'concepts/deep.txt'), 'utf8').split('\n').forEach((l, i) => { if (!l.trim() || l.startsWith('//')) return; const p = l.replace(/\$[^$]*\$/g, m => m.replace(/\|/g, '\u0001')).split('|').map(x => x.replace(/\u0001/g, '|')); if (p.length !== 4 || !(p[0] in IDXC)) throw new Error('deep.txt:' + (i + 1)); DEEP[p[0]] = p.slice(1); });
{ const no = IQ.data.c.filter(c => !DEEP[c.id]).map(c => c.id); if (no.length) throw new Error('deep.txt: no text for ' + no.join(', ')); }
const deepBody = JSON.stringify(DEEP), deepRel = 'data/deep.' + hash(deepBody) + '.json'; put(deepRel, deepBody); prune('data', new Set([idxRel, conRel, matchRel, passRel, mockRel, qualRel, deepRel]));

/* ---------- 3. lazy script chunks ---------- */
const chunks = {}, distKeep = new Set();
function chunk(name, files, extra) { // .css files of a chunk are added to the page when the chunk loads
  const css = files.filter(f => /\.css$/.test(f)); files = files.filter(f => !/\.css$/.test(f));
  if (css.length) { const c = css.map(read).join('\n'); extra = (extra ? extra + '\n;\n' : '') + '(function(){var s=document.createElement("style");s.textContent=' + JSON.stringify(esbuild ? esbuild.transformSync(c, { loader: 'css', minify: true, charset: 'utf8' }).code : c) + ';document.head.appendChild(s)})();'; }
  const body = files.map(f => '/* ' + f + ' */\n' + read(f)).join('\n;\n') + (extra ? '\n;\n' + extra : '');
  const out = esbuild ? esbuild.transformSync(body, { minify: true, charset: 'utf8', target: 'es2019', legalComments: 'none' }).code : body;
  const rel = 'dist/' + name + '.' + hash(out) + '.js';
  put(rel, out); distKeep.add(rel); chunks[name] = rel;
}
for (const s of Object.keys(SRC.lessons)) chunk('les-' + s, SRC.lessons[s]);
chunk('sims', SRC.sims); chunk('zh', SRC.zh);
if (SRC.admin) chunk('admin', SRC.admin);
Object.keys(SRC.features || {}).forEach(k => chunk(k, SRC.features[k]));
/* real example sentences for every Chinese term, taken from the question bank and the grammar drills
   (exam and textbook questions first). simple: Chinese-language questions and drills; academic: mathematics,
   physics and chemistry questions. Each is [sentence, question id or '']. Nothing is written by hand. */
const wordEx = {};
{
  const terms = new Set(); Object.values(win.WORDBANK || {}).forEach(a => Array.isArray(a) && a.forEach(w => terms.add(w[2])));
  ((win.ZH && win.ZH.words) || []).forEach(w => terms.add(w[0]));
  const simple = [], acad = [];
  const bal = x => { const o = (x.match(/[“「（(]/g) || []).length, c = (x.match(/[”」）)]/g) || []).length; return o === c ? x : x.replace(/^[“「（(]/, '').replace(/[”」）)]$/, ''); };
  const meta = /怎么读|的意思|的拼音|拼音是|反义词|近义词|同义词|量词|声调|部首|笔画|汉字是|应填|填入|选出|下列|正确的是|哪个|哪一|什么意思/;
  const cut = t => String(t || '').split(/(?<=[。！？；])|\n/).map(x => bal(x.replace(/\s{2,}/g, ' ').trim())).filter(x => /[\u4e00-\u9fff]/.test(x) && x.length >= 6 && x.length <= 40 && !/[{}\\$_＿]/.test(x) && !meta.test(x) && !/\(\s*\)|（\s*）/.test(x));
  ((win.ZH && win.ZH.grammar) || []).forEach(g => { const o = String(g[1]).split('|'); simple.push([String(g[0]).replace(/_{2,}/, o[g[2]]), '']); });
  ALL.slice().sort((a, b) => ((b.src && b.src.k !== 'trial') ? 1 : 0) - ((a.src && a.src.k !== 'trial') ? 1 : 0)).forEach(q => { cut(q.q && q.q.zh).forEach(x => (q.s === 'chinese' ? simple : acad).push([x, q.id])); });
  Object.values(win.PASSAGES || {}).forEach(p => cut(p && p.zh).forEach(x => simple.push([x, ''])));
  const find = (list, t) => { let best = null; for (const x of list) if (x[0].includes(t) && x[0] !== t) { if (!best || Math.abs(x[0].length - 16) < Math.abs(best[0].length - 16)) best = x; if (x[0].length >= 8 && x[0].length <= 24) break; } return best; };
  terms.forEach(t => { const a = find(simple, t), b = find(acad, t); if (a || b) wordEx[t] = { s: a || undefined, a: b || undefined }; });
}
chunk('words', SRC.words, 'window.WORD_EX=' + JSON.stringify(wordEx) + ';');

/* ---------- 4. counts (all real, computed from the content) ---------- */
const sub = {}, lesson = {}, byExam = {}, paper = {};
ALL.forEach(q => {
  const isExam = q.src && q.src.k !== 'trial';
  const a = sub[q.s] = sub[q.s] || { t: 0, e: 0, tr: 0 }; a.t++; isExam ? a.e++ : a.tr++;
  const b = lesson[q.l] = lesson[q.l] || { t: 0, e: 0 }; b.t++; if (isExam) b.e++;
  if (q.src && q.src.exam) { byExam[q.src.exam] = (byExam[q.src.exam] || 0) + 1; const k = q.src.exam + '|' + q.s; paper[k] = (paper[k] || 0) + 1; }
});
const W = win.WORDBANK || {}, zhWords = ((win.ZH && win.ZH.words) || []).length;
/* distinct Chinese terms: a word in both the subject lists and the general list counts once */
const wordCount = new Set([].concat(...Object.keys(W).map(k => Array.isArray(W[k]) ? W[k].map(w => w[2]) : []), ((win.ZH && win.ZH.words) || []).map(w => w[0]))).size;
Object.keys(sub).forEach(s => { sub[s].u = QUAL.subj[s].unique; });
const N = {
  total: ALL.length, curated: curated.length, generated: generated.length,
  exam: ALL.filter(q => q.src && q.src.k !== 'trial').length, trial: ALL.filter(q => !q.src || q.src.k === 'trial').length,
  subj: sub, lesson, byExam, paper,
  lessons: Object.keys(unitOf).length, lessonContent: Object.keys(win.LESSONS || {}).length,
  sims: Object.keys(win.SIMS || {}).length, words: wordCount, papers: Object.keys(EXAMS).filter(k => byExam[k]).length,
  uniq: QUAL.sum.unique, uexam: QUAL.sum.exam, ideas: QUAL.sum.ideas, fams: QUAL.sum.families, mocks: MK.papers.length, concepts: IQ.stats.used, families: IQ.stats.families, dups: IQ.stats.dupExtra,
  docs: new Set([].concat(...Object.values(IQ.data.papers))).size // dated past papers (recalled or official)
};
const simLesson = {}; CUR.subjects.forEach(s => s.units.forEach(u => u.lessons.forEach(l => { if (l.sim) (simLesson[l.sim] = simLesson[l.sim] || []).push(l.id); })));
Object.keys(win.LESSONS || {}).forEach(lid => ((win.LESSONS[lid].sec) || []).forEach(x => { if (x.sim) (simLesson[x.sim] = simLesson[x.sim] || []).includes(lid) || simLesson[x.sim].push(lid); }));
Object.keys(win.SIMS || {}).forEach(k => ((win.SIMS[k].les) || []).forEach(l => { const a = (simLesson[k] = simLesson[k] || []); if (!a.includes(l)) a.push(l); }));
// each simulation's title, read from its own source (title: tr(api, ar, en, zh)), for the lab page
const simTitle = k => { const m = String(win.SIMS[k].mount || '').match(/title:\s*(?:tr|T)\(\s*api\s*,\s*(['"`])((?:(?!\1).)*)\1\s*,\s*(['"`])((?:(?!\3).)*)\3\s*,\s*(['"`])((?:(?!\5).)*)\5/); return m ? { ar: m[2], en: m[4], zh: m[6] } : null; };
const simMeta = {}; Object.keys(win.SIMS || {}).forEach(k => { const s = win.SIMS[k]; simMeta[k] = { t: s.title || simTitle(k), l: simLesson[k] || [] }; });

{ const G = win.SIM_GUIDE || {}, cs = new Set(IQ.data.c.map(c => c.id)), bad = Object.keys(win.SIMS).filter(k => !G[k] || G[k].length !== 4 || !cs.has(G[k][0])).concat(Object.keys(G).filter(k => !win.SIMS[k])); if (bad.length) throw new Error('experiments without a guide or with an unknown concept: ' + bad.join(', ')); }
/* ---------- 5. core bundle ---------- */
/* what a download costs: [bytes stored on the device, bytes sent over the network] for every content file */
const zlib = require('zlib'), sizes = {}; const szOf = f => { const b = fs.readFileSync(path.join(ROOT, f)); sizes[f] = [b.length, zlib.gzipSync(b, { level: 6 }).length]; };
Object.values(units).forEach(u => { szOf(u.f); if (u.x) szOf(u.x); }); Object.values(chunks).concat([idxRel, conRel, matchRel, passRel, deepRel, mockRel, qualRel]).forEach(szOf);
const sizeBody = JSON.stringify(sizes), sizeRel = 'data/sizes.' + hash(sizeBody) + '.json'; put(sizeRel, sizeBody);
const DATA = { units, idx: idxRel, concepts: conRel, match: matchRel, pass: passRel, deep: deepRel, mocks: mockRel, quality: qualRel, sizes: sizeRel, chunks, deps: Object.assign({}, SRC.featureDeps, { 'les-chinese': ['zh'], sims: ['zh'], words: ['zh'] }), n: N, simMeta, figs: bankFigs, passages: win.PASSAGES || {} };
const manifest = 'window.CSCA_DATA=' + JSON.stringify(DATA) + ';';
put('data/manifest.json', JSON.stringify(DATA, null, 1) + '\n'); // for tools and the service worker; the app reads the copy inside core
const coreFiles = SRC.core.concat(SRC.app);
const coreSrc = [manifest].concat(coreFiles.map(f => '/* ' + f + ' */\n' + read(f))).join('\n;\n');
const coreOut = esbuild ? esbuild.transformSync(coreSrc, { minify: true, charset: 'utf8', target: 'es2019', legalComments: 'none' }).code : coreSrc;
const coreRel = 'dist/core.' + hash(coreOut) + '.js';
put(coreRel, coreOut); distKeep.add(coreRel);

const cssSrc = SRC.css.map(f => read(f)).join('\n');
const cssOut = esbuild ? esbuild.transformSync(cssSrc, { loader: 'css', minify: true, charset: 'utf8' }).code : cssSrc;
const cssRel = 'dist/app.' + hash(cssOut) + '.css';
put(cssRel, cssOut); distKeep.add(cssRel);
prune('dist', distKeep);

/* ---------- 6. index.html ---------- */
const htmlPath = 'index.html';
let html = read(htmlPath);
const repl = (name, body) => {
  const re = new RegExp('<!--' + name + ':start-->[\\s\\S]*?<!--' + name + ':end-->');
  if (!re.test(html)) throw new Error('marker ' + name + ' missing in csca/index.html');
  html = html.replace(re, '<!--' + name + ':start-->' + body + '<!--' + name + ':end-->');
};
repl('csca-css', '\n  <link rel="preload" href="../fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2" as="font" type="font/woff2" crossorigin>\n  <link rel="preload" href="../fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2" as="font" type="font/woff2" crossorigin>\n  <link rel="stylesheet" href="../fonts/fonts.css">\n  <link rel="stylesheet" href="' + cssRel + '">\n  ');
// A first-time visitor sees the pre-rendered landing page; the app script starts right after its first frame so it does
// not compete with the page's fonts and styles. A returning student (or a deep link) gets it at once.
repl('csca-js', '\n  <script>(function(){var d=document,done=0;function go(){if(done)return;done=1;var s=d.createElement("script");s.src="' + coreRel + '";d.body.appendChild(s)}' +
  'if(/\\b(has-ses|lp-x)\\b/.test(d.documentElement.className)||location.hash.length>2)go();else{requestAnimationFrame(function(){requestAnimationFrame(function(){setTimeout(go,0)})});setTimeout(go,600)}})()</script>\n  ');
// the public landing page, rendered now in Arabic so a visitor sees it before any script runs
{
  const lw = {}; vm.runInNewContext(read('js/landing.js'), { window: Object.assign(lw, { MEEP_FOUNDER: win.MEEP_FOUNDER }), Number, String });
  const lessonsBy = {}; CUR.subjects.forEach(s => { lessonsBy[s.id] = s.units.reduce((a, u) => a + u.lessons.length, 0); });
  const page = lw.MEEP_LANDING.html('ar', Object.assign({}, N, { total: N.uniq, exam: N.uexam }), { lessonsBy, official: (win.MEEP_CONFIG || {}).officialSite });
  const used = [...new Set((page.match(/#i-[a-z0-9]+/g) || []).map(x => x.slice(3)))];
  const icoSrc = read('js/icons.js'), sym = [];
  used.forEach(k => { const m = icoSrc.match(new RegExp('\\n\\s+' + k + ": '([^']*)'")); if (!m) throw new Error('icon ' + k + ' missing in js/icons.js'); sym.push('<symbol id="i-' + k + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + m[1] + '</symbol>'); });
  repl('landing', '<svg id="lp-ico" xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">' + sym.join('') + '</svg>' + page);
}
put(htmlPath, html);

console.log((CHECK ? 'check: ' : '') + (written.length ? written.length + ' file(s) ' + (CHECK ? 'would change' : 'written') : 'up to date') + ' · ' + N.total + ' questions (' + N.curated + ' curated + ' + N.generated + ' generated) in ' + Object.keys(units).length + ' chapters · ' + N.lessons + ' lessons · ' + N.sims + ' simulations · ' + N.words + ' words · ' + N.concepts + ' concepts in use · ' + N.families + ' question families · ' + N.dups + ' repeated copies');
if (process.env.CSCA_DEBUG) written.forEach(f => console.log('  ' + f));
if (CHECK && written.length) process.exitCode = 1;
